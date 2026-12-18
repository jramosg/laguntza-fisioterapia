import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { contactSchema } from '../src/server/contact-schema.ts';
import { processContact, ContactRateLimit } from '../src/server/contact.ts';
import {
	renderContact,
	renderConfirmation
} from '../src/server/contact-emails.ts';
import {
	isAllowedAttachment,
	maxAttachments,
	maxAttachmentSize,
	maxTotalAttachmentSize
} from '../src/lib/contact.ts';
const fixture = {
	requestId: '9b324342-d56c-48d9-a01e-f96f0a089c69',
	lang: 'es',
	name: 'Prueba',
	email: 'visitor@example.com',
	phone: '+33 6 12 34 56 78',
	message: 'Consulta de prueba',
	privacyAcknowledged: 'informed',
	website: '',
	attachments: []
};
const settings = {
	enabled: true,
	from: 'Laguntza <clinic@example.com>',
	companyEmail: 'clinic@example.com'
};

test('disabled delivery never invokes the provider, including without credentials', async () => {
	let calls = 0;
	const result = await processContact(fixture, { enabled: false }, async () => {
		calls++;
	});
	assert.equal(result.delivered, false);
	assert.equal(calls, 0);
});
test('validates and normalizes contact fields and ignores client-supplied mail routing', () => {
	const result = contactSchema.parse({
		...fixture,
		name: '  Prueba  ',
		phone: null,
		to: 'other@example.com',
		from: 'other@example.com'
	});
	assert.equal(result.name, 'Prueba');
	assert.equal(result.phone, '');
	assert.equal('to' in result, false);
	assert.equal('from' in result, false);
});
test('rejects malformed requests and excessive message length', () => {
	for (const values of [
		{ name: ' ' },
		{ email: 'bad' },
		{ lang: 'en' },
		{ requestId: 'bad' },
		{ message: 'x'.repeat(6001) }
	]) {
		assert.equal(
			contactSchema.safeParse({ ...fixture, ...values }).success,
			false
		);
	}
});
test('requires an explicit privacy acknowledgement on the server', () => {
	for (const value of [
		undefined,
		false,
		true,
		'',
		'false',
		'on',
		'accepted',
		'read'
	]) {
		assert.equal(
			contactSchema.safeParse({ ...fixture, privacyAcknowledged: value })
				.success,
			false
		);
	}
	assert.equal(contactSchema.safeParse(fixture).success, true);
});
test('enforces attachment size, extension, filename and count on the server', async () => {
	const pdf = new File(['%PDF-1.7\nproof'], 'sample.pdf', {
		type: 'application/pdf'
	});
	assert.equal(
		(await contactSchema.safeParseAsync({ ...fixture, attachments: [pdf] }))
			.success,
		true
	);
	for (const files of [
		[pdf, pdf, pdf, pdf],
		[new File(['proof'], 'script.exe')],
		[new File(['proof'], '../sample.pdf')],
		[new File(['MZ executable'], 'renamed.pdf', { type: 'application/pdf' })],
		[new File(['%PDF-1.7\nproof'], 'wrong.pdf', { type: 'image/png' })],
		[new File(['plain\u0000text'], 'sample.txt', { type: 'text/plain' })],
		[new File(['proof'], 'sample\u202e.pdf')],
		[new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'large.pdf')],
		[1, 2].map(
			n =>
				new File(
					['%PDF-1.7\n', new Uint8Array(8 * 1024 * 1024)],
					`large-${n}.pdf`,
					{ type: 'application/pdf' }
				)
		)
	])
		assert.equal(
			(await contactSchema.safeParseAsync({ ...fixture, attachments: files }))
				.success,
			false
		);
});
test('escapes visitor data in HTML while preserving literal content in plain text', () => {
	const input = {
		...fixture,
		name: '<img onerror="alert(1)">',
		message: '$& <script>alert(1)</script>'
	};
	const result = renderContact(input);
	assert.ok(!result.html.includes(input.name));
	assert.ok(!result.html.includes('<script>'));
	assert.ok(result.html.includes('&lt;script&gt;'));
	assert.ok(result.html.includes('$&amp;'));
	assert.ok(result.text.includes(input.message));
});
test('uses server-configured recipients, reply-to, BCC and an idempotency key', async () => {
	const messages = [];
	const result = await processContact(
		fixture,
		{ ...settings, bcc: 'archive@example.com' },
		async (message, options) => {
			messages.push({ message, options });
			return { data: { id: 'mock' }, error: null };
		}
	);
	assert.equal(result.delivered, true);
	const [sent, confirmation] = messages;
	assert.deepEqual(sent.message.to, ['clinic@example.com']);
	assert.equal(sent.message.replyTo, 'visitor@example.com');
	assert.deepEqual(sent.message.bcc, ['archive@example.com']);
	assert.equal(
		sent.options.idempotencyKey,
		`laguntza-contact:${fixture.requestId}`
	);
	assert.deepEqual(confirmation.message.to, ['visitor@example.com']);
	assert.equal(confirmation.message.attachments, undefined);
	assert.equal(confirmation.message.bcc, undefined);
	assert.ok(!confirmation.message.text.includes(fixture.message));
	assert.ok(!confirmation.message.text.includes(fixture.phone));
	for (const content of [
		confirmation.message.html,
		confirmation.message.text
	]) {
		assert.ok(!content.includes(fixture.name));
		assert.ok(!content.includes(fixture.email));
		assert.ok(!content.includes(fixture.message));
		assert.ok(!content.includes(fixture.phone));
	}
	assert.equal(
		confirmation.options.idempotencyKey,
		`laguntza-contact:${fixture.requestId}:confirmation`
	);
});
test('preserves Basque templates and attachment data', async () => {
	const messages = [];
	await processContact(
		{
			...fixture,
			lang: 'eu',
			attachments: [
				new File(['%PDF-1.7\nproof'], 'sample.pdf', { type: 'application/pdf' })
			]
		},
		settings,
		async message => {
			messages.push(message);
			return { data: { id: 'mock' }, error: null };
		}
	);
	const [sent, confirmation] = messages;
	assert.ok(sent.subject.startsWith('Kontsulta berria'));
	assert.ok(confirmation.subject.startsWith('Zure mezua'));
	assert.ok(confirmation.html.includes('Eskerrik asko<br />idazteagatik.'));
	assert.ok(confirmation.text.includes('Zure mezua Laguntzara iritsi da.'));
	assert.ok(!confirmation.html.includes('sample.pdf'));
	assert.equal(
		sent.attachments[0].content,
		Buffer.from('%PDF-1.7\nproof').toString('base64')
	);
	assert.ok(sent.html.includes('sample.pdf'));
});
test('does not report delivery success when configuration or provider fails', async () => {
	await assert.rejects(
		processContact(fixture, { enabled: true }, async () => {})
	);
	await assert.rejects(
		processContact(fixture, settings, async () => ({
			data: null,
			error: { message: 'rejected' }
		}))
	);
});
test('renders both locales, multiline messages and literal placeholder-like input', () => {
	for (const lang of ['eu', 'es']) {
		const input = {
			...fixture,
			lang,
			message: 'Primera línea\n{{name}} & segunda'
		};
		const clinic = renderContact(input);
		const confirmation = renderConfirmation(lang);
		assert.ok(clinic.html.includes(`<html lang="${lang}"`));
		assert.ok(confirmation.html.includes(`<html lang="${lang}"`));
		assert.ok(
			clinic.html.includes('Primera línea<br />{{name}} &amp; segunda')
		);
		assert.ok(clinic.text.includes(input.message));
		assert.ok(
			confirmation.html.includes(
				lang === 'eu' ? 'Eskerrik asko' : 'Gracias por'
			)
		);
		assert.ok(!confirmation.html.includes(input.message));
		assert.ok(Buffer.byteLength(confirmation.html) < 30 * 1024);
	}
});
test('rate limits per IP, with separate minute and hour budgets', () => {
	const limit = new ContactRateLimit();
	assert.equal(limit.allow('one', 0), true);
	assert.equal(limit.allow('one', 1), true);
	assert.equal(limit.allow('one', 2), false);
	assert.equal(limit.allow('two', 2), true);
	assert.equal(limit.allow('one', 60001), true);
	assert.equal(limit.allow('one', 60002), true);
	assert.equal(limit.allow('one', 120003), true);
	assert.equal(limit.allow('one', 180004), false);
	assert.equal(limit.allow('one', 3600002), true);
});

function loadContactFormHelpers() {
	const raw = readFileSync(
		new URL('../src/components/forms/contact-form.ts', import.meta.url),
		'utf8'
	);
	const stripped = stripTypeScriptTypes(raw)
		.replace(/^import[\s\S]*?;\s*/gm, '')
		.replace(/^export /gm, '');
	class MockHTMLElement {}
	const customElements = {
		get: () => undefined,
		define: () => {}
	};
	return runInNewContext(
		`${stripped}\n({
			DRAFT_STORAGE_KEY,
			attachmentLimitError,
			getRecoveryActions,
			validateContactFields,
			mapServerFieldErrors,
			loadDraft,
			saveDraft,
			clearDraft
		});`,
		{
			HTMLElement: MockHTMLElement,
			customElements,
			actions: {},
			isInputError: () => false,
			isAllowedAttachment,
			maxAttachments,
			maxAttachmentSize,
			maxTotalAttachmentSize
		}
	);
}

test('normalizes optional attendanceCertificate boolean and FormData values', () => {
	assert.equal(contactSchema.parse(fixture).attendanceCertificate, false);
	for (const truthy of [true, 'true', 'on', '1']) {
		assert.equal(
			contactSchema.parse({ ...fixture, attendanceCertificate: truthy })
				.attendanceCertificate,
			true
		);
	}
	for (const falsy of [false, 'false', '', null, undefined]) {
		assert.equal(
			contactSchema.parse({ ...fixture, attendanceCertificate: falsy })
				.attendanceCertificate,
			false
		);
	}
});

test('includes 24-working-hour SLA and attendance certificate info in bilingual confirmation emails without visitor data', () => {
	const es = renderConfirmation('es');
	assert.match(es.html, /24 horas laborables/i);
	assert.match(es.text, /24 horas laborables/i);
	assert.match(es.html, /justificante de asistencia/i);
	assert.match(es.text, /justificante de asistencia/i);

	const eu = renderConfirmation('eu');
	assert.match(eu.html, /24 lanordu/i);
	assert.match(eu.text, /24 lanordu/i);
	assert.match(eu.html, /bertaratze-ziurtagiria/i);
	assert.match(eu.text, /bertaratze-ziurtagiria/i);
});

test('renders attendance certificate selection in clinic emails for both locales', () => {
	const esRequested = renderContact({
		...fixture,
		lang: 'es',
		attendanceCertificate: true
	});
	assert.match(esRequested.html, /JUSTIFICANTE DE ASISTENCIA/);
	assert.match(esRequested.html, /Sí, solicitado/);
	assert.match(esRequested.text, /JUSTIFICANTE DE ASISTENCIA: Sí, solicitado/);

	const esNotRequested = renderContact({
		...fixture,
		lang: 'es',
		attendanceCertificate: false
	});
	assert.match(esNotRequested.html, /No solicitado/);
	assert.match(
		esNotRequested.text,
		/JUSTIFICANTE DE ASISTENCIA: No solicitado/
	);

	const euRequested = renderContact({
		...fixture,
		lang: 'eu',
		attendanceCertificate: true
	});
	assert.match(euRequested.html, /BERTARATZE-ZIURTAGIRIA/);
	assert.match(euRequested.html, /Bai, eskatuta/);
	assert.match(euRequested.text, /BERTARATZE-ZIURTAGIRIA: Bai, eskatuta/);
});

test('validates contact fields inline, maps Astro 400 Zod errors, and lists DOCX in attachment errors', () => {
	const helpers = loadContactFormHelpers();

	const esErrors = helpers.validateContactFields(
		{
			name: ' ',
			email: 'ane@ejemplo',
			phone: '1'.repeat(33),
			message: '',
			privacyAcknowledged: false
		},
		false
	);
	assert.ok(esErrors.name);
	assert.ok(esErrors.email);
	assert.ok(esErrors.phone);
	assert.ok(esErrors.message);
	assert.ok(esErrors.privacyAcknowledged);

	const euErrors = helpers.validateContactFields(
		{
			name: 'Ane',
			email: 'ane@example.com',
			phone: '688 734 113',
			message: 'Kaixo',
			privacyAcknowledged: true
		},
		true
	);
	assert.deepEqual({ ...euErrors }, {});

	const mapped = helpers.mapServerFieldErrors(
		{
			email: ['Invalid email'],
			attachments: ['Invalid attachment']
		},
		false
	);
	assert.ok(mapped.fieldErrors.email);
	assert.match(mapped.attachmentError, /DOCX/);
	assert.match(helpers.attachmentLimitError(true), /DOCX/);
	assert.match(helpers.attachmentLimitError(false), /DOCX/);
});

test('persists contact drafts in sessionStorage without files and degrades safely when storage is blocked', () => {
	const helpers = loadContactFormHelpers();
	const backing = new Map();
	const storage = {
		getItem: key => backing.get(key) ?? null,
		setItem: (key, value) => backing.set(key, value),
		removeItem: key => backing.delete(key)
	};

	const saved = helpers.saveDraft(
		{
			name: 'Ane Etxeberria',
			email: 'ane@example.com',
			phone: '600 000 000',
			message: 'Dolor lumbar',
			attendanceCertificate: true
		},
		storage
	);
	assert.equal(saved, true);
	assert.deepEqual(
		{ ...helpers.loadDraft(storage) },
		{
			name: 'Ane Etxeberria',
			email: 'ane@example.com',
			phone: '600 000 000',
			message: 'Dolor lumbar',
			attendanceCertificate: true
		}
	);
	assert.ok(!backing.get(helpers.DRAFT_STORAGE_KEY).includes('attachments'));

	helpers.clearDraft(storage);
	assert.equal(helpers.loadDraft(storage), null);

	const blocked = {
		getItem: () => {
			throw new Error('blocked');
		},
		setItem: () => {
			throw new Error('blocked');
		},
		removeItem: () => {
			throw new Error('blocked');
		}
	};
	assert.equal(helpers.loadDraft(blocked), null);
	assert.equal(
		helpers.saveDraft(
			{
				name: 'Ane',
				email: '',
				phone: '',
				message: '',
				attendanceCertificate: false
			},
			blocked
		),
		false
	);
	assert.doesNotThrow(() => helpers.clearDraft(blocked));
});

test('provides clickable WhatsApp and phone recovery links in both JS failures and noscript fallback', () => {
	const helpers = loadContactFormHelpers();
	for (const eu of [false, true]) {
		const recovery = helpers.getRecoveryActions(eu);
		assert.ok(recovery.retryLabel.length > 0);
		assert.deepEqual(
			Array.from(recovery.links, link => link.href),
			['https://wa.me/34688734113', 'tel:+34943036070', 'tel:+34688734113']
		);
	}

	const astroSource = readFileSync(
		new URL('../src/components/forms/ContactForm.astro', import.meta.url),
		'utf8'
	);
	const noscript = astroSource.match(/<noscript>([\s\S]*?)<\/noscript>/)?.[1];
	assert.ok(noscript, 'Expected <noscript> block in ContactForm.astro');
	assert.match(noscript, /href=\{WhatsApp\.url\}/);
	assert.match(noscript, /href=\{Phone\.url\}/);
	assert.match(noscript, /href=\{WhatsApp\.urlCall\}/);
});
