import assert from 'node:assert/strict';
import test from 'node:test';
import {
	VOUCHER_CONTENT,
	VOUCHER_TIER_IDS,
	VOUCHER_VALIDITY_MONTHS
} from '../src/config/voucher.ts';
import {
	buildVoucherWhatsAppUrl,
	formatVoucherWhatsAppMessage,
	getVoucherTier
} from '../src/lib/voucher.ts';
import { voucherRequestSchema } from '../src/server/voucher-schema.ts';
import {
	generateVoucherReference,
	renderVoucherBuyerEmail,
	renderVoucherClinicEmail,
	voucherEmailSubjects
} from '../src/server/voucher-emails.ts';
import { processVoucherRequest } from '../src/server/voucher.ts';

const fixture = {
	requestId: '9b324342-d56c-48d9-a01e-f96f0a089c69',
	lang: 'es',
	tier: '3-sessions',
	name: 'Ane Etxebarria',
	email: 'buyer@example.com',
	phone: '688 111 222',
	recipientName: 'Mikel Etxebarria',
	dedication: 'Zorionak! Cuídate mucho.',
	privacyAcknowledged: 'informed',
	website: ''
};

const settings = {
	enabled: true,
	from: 'Laguntza <clinic@example.com>',
	companyEmail: 'clinic@example.com'
};

test('bilingual voucher catalog defines 1, 3, and 5 session tiers with 12-month validity', () => {
	assert.equal(VOUCHER_VALIDITY_MONTHS, 12);
	for (const lang of ['es', 'eu']) {
		const content = VOUCHER_CONTENT[lang];
		assert.deepEqual(
			content.tiers.map(t => t.id),
			[...VOUCHER_TIER_IDS]
		);
		assert.deepEqual(
			content.tiers.map(t => t.sessions),
			[1, 3, 5]
		);
		assert.ok(content.redemption.steps.length >= 3);
	}
});

test('formats localized WhatsApp messages and URLs for every tier in Spanish and Basque', () => {
	const baseUrl = 'https://wa.me/34688734113';
	for (const tierId of VOUCHER_TIER_IDS) {
		const esTier = getVoucherTier('es', tierId);
		const esMsg = formatVoucherWhatsAppMessage('es', tierId);
		assert.ok(esMsg.includes(esTier.label.toLowerCase()));
		assert.equal(
			buildVoucherWhatsAppUrl(baseUrl, 'es', tierId),
			`${baseUrl}?text=${encodeURIComponent(esMsg)}`
		);

		const euTier = getVoucherTier('eu', tierId);
		const euMsg = formatVoucherWhatsAppMessage('eu', tierId);
		assert.ok(
			euTier.sessions === 1
				? euMsg.includes('saio bateko')
				: euMsg.includes(`${euTier.sessions} saioko`)
		);
		assert.equal(
			buildVoucherWhatsAppUrl(baseUrl, 'eu', tierId),
			`${baseUrl}?text=${encodeURIComponent(euMsg)}`
		);
	}
});

test('validates and normalizes voucher request fields while ignoring unknown fields', () => {
	const parsed = voucherRequestSchema.parse({
		...fixture,
		name: '  Ane Etxebarria  ',
		recipientName: '  Mikel Etxebarria  ',
		phone: null,
		dedication: null,
		to: 'attacker@example.com'
	});
	assert.equal(parsed.name, 'Ane Etxebarria');
	assert.equal(parsed.recipientName, 'Mikel Etxebarria');
	assert.equal(parsed.phone, '');
	assert.equal(parsed.dedication, '');
	assert.equal('to' in parsed, false);
});

test('rejects invalid voucher tiers, missing required fields, bad email, and invalid privacy acknowledgement', () => {
	for (const invalid of [
		{ name: '   ' },
		{ email: 'not-an-email' },
		{ recipientName: '' },
		{ tier: '10-sessions' },
		{ lang: 'en' },
		{ requestId: 'not-a-uuid' },
		{ dedication: 'x'.repeat(401) },
		{ privacyAcknowledged: undefined },
		{ privacyAcknowledged: 'on' },
		{ privacyAcknowledged: 'accepted' }
	]) {
		assert.equal(
			voucherRequestSchema.safeParse({ ...fixture, ...invalid }).success,
			false
		);
	}
	assert.equal(voucherRequestSchema.safeParse(fixture).success, true);
});

test('generates deterministic reference codes and escapes user content in clinic and buyer emails', () => {
	const reference = generateVoucherReference(fixture.requestId);
	assert.match(reference, /^LAG-[A-F0-9]{4}-[A-F0-9]{4}$/);
	assert.equal(reference, generateVoucherReference(fixture.requestId));

	const unsafeInput = {
		...fixture,
		name: '<script>alert(1)</script>',
		recipientName: 'Mikel & <b>Ana</b>',
		dedication: 'Línea 1\n<img onerror="x"> & abrazo'
	};

	for (const lang of ['es', 'eu']) {
		const localized = { ...unsafeInput, lang };
		const clinic = renderVoucherClinicEmail(localized, reference);
		const buyer = renderVoucherBuyerEmail(localized, reference);

		for (const email of [clinic, buyer]) {
			assert.ok(email.html.includes(`<html lang="${lang}"`));
			assert.ok(email.html.includes(reference));
			assert.ok(email.text.includes(reference));
			assert.ok(!email.html.includes('<script>'));
			assert.ok(!email.html.includes('<img onerror="x">'));
			assert.ok(email.html.includes('&amp;'));
		}

		assert.ok(clinic.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
		assert.ok(buyer.html.includes('Bizum'));
		assert.ok(buyer.text.includes('Bizum'));
		assert.ok(buyer.text.includes(unsafeInput.recipientName));
		assert.ok(buyer.text.includes(unsafeInput.dedication));
	}
});

test('disabled delivery returns reference without invoking Resend provider', async () => {
	let calls = 0;
	const result = await processVoucherRequest(
		fixture,
		{ enabled: false },
		async () => {
			calls++;
			return { data: { id: 'never' }, error: null };
		}
	);
	assert.equal(result.delivered, false);
	assert.match(result.reference, /^LAG-/);
	assert.equal(calls, 0);
});

test('enabled delivery sends both clinic notification and buyer printable voucher email via Resend', async () => {
	const sent = [];
	const result = await processVoucherRequest(
		{ ...fixture, lang: 'eu', tier: '5-sessions' },
		{ ...settings, bcc: 'archive@example.com' },
		async (message, options) => {
			sent.push({ message, options });
			return { data: { id: `msg-${sent.length}` }, error: null };
		}
	);

	assert.equal(result.delivered, true);
	assert.equal(sent.length, 2);

	const [clinic, buyer] = sent;
	const expectedSubjects = voucherEmailSubjects('eu', result.reference);
	assert.deepEqual(clinic.message.to, ['clinic@example.com']);
	assert.equal(clinic.message.replyTo, fixture.email);
	assert.deepEqual(clinic.message.bcc, ['archive@example.com']);
	assert.equal(clinic.message.subject, expectedSubjects.clinic);
	assert.equal(
		clinic.options.idempotencyKey,
		`laguntza-voucher:${fixture.requestId}:clinic`
	);
	assert.ok(clinic.message.html.includes('5 saio'));

	assert.deepEqual(buyer.message.to, [fixture.email]);
	assert.equal(buyer.message.replyTo, 'info@laguntzafisioterapia.com');
	assert.equal(buyer.message.bcc, undefined);
	assert.equal(buyer.message.subject, expectedSubjects.buyer);
	assert.equal(
		buyer.options.idempotencyKey,
		`laguntza-voucher:${fixture.requestId}:buyer`
	);
	assert.ok(buyer.message.html.includes('5 saio'));
	assert.ok(buyer.message.html.includes(fixture.recipientName));
	assert.ok(buyer.message.html.includes(result.reference));
});

test('rejects voucher delivery when configuration is missing or clinic send fails', async () => {
	await assert.rejects(
		processVoucherRequest(fixture, { enabled: true }, async () => ({
			data: null,
			error: null
		}))
	);
	await assert.rejects(
		processVoucherRequest(fixture, settings, async () => ({
			data: null,
			error: { message: 'rejected' }
		}))
	);
});
