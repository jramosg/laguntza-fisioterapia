import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { contactSchema } from '../src/server/contact-schema.ts';
import { processContact, ContactRateLimit } from '../src/server/contact.ts';
import {
	renderContact,
	renderConfirmation
} from '../src/server/contact-emails.ts';
import {
	formatMessage,
	getContactFormMessages,
	mapServerInputErrors,
	mergeDescribedBy,
	removeDescribedBy,
	validateContactField,
	validateContactForm
} from '../src/lib/contact-validation.ts';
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
test('validates DOCX attachments via ZIP central directory entries and rejects macros or comment spoofing', async () => {
	const docxMime =
		'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
	const makeDocx = (bytes, name = 'report.docx') =>
		new File([bytes], name, { type: docxMime });

	const validDocx = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' }
	]);
	const validWithCommentAndEmbedding = buildZip(
		[
			{ name: 'word/document.xml', data: '<w:document/>' },
			{ name: '[Content_Types].xml', data: '<Types/>' },
			{ name: 'word/embeddings/oleObject1.bin', data: 'ole' }
		],
		'Created by office suite'
	);

	for (const archive of [validDocx, validWithCommentAndEmbedding]) {
		assert.equal(
			(
				await contactSchema.safeParseAsync({
					...fixture,
					attachments: [makeDocx(archive)]
				})
			).success,
			true
		);
	}

	const lowerVba = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/vbaProject.bin', data: 'inert' }
	]);
	const upperVba = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/VBAPROJECT.BIN', data: 'inert' }
	]);
	const vbaData = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/vbaData.xml', data: '<vba/>' }
	]);
	const activeX = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/activeX/activeX1.xml', data: '<ax/>' }
	]);
	const renamedBin = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/macroPayload.bin', data: 'inert' }
	]);
	const commentSpoof = buildZip(
		[{ name: 'inert.txt', data: 'not a docx' }],
		'[Content_Types].xml word/document.xml'
	);
	const payloadSpoof = buildZip([
		{
			name: 'inert.txt',
			data: '[Content_Types].xml word/document.xml'
		}
	]);
	const truncatedZip = validDocx.subarray(0, validDocx.length - 5);
	const duplicateEocd = Buffer.concat([validDocx, validDocx.subarray(-22)]);
	const backslashVba = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word\\VBAPROJECT.BIN', data: 'inert' }
	]);
	const traversalBin = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/embeddings/../macro.bin', data: 'inert' }
	]);
	const zip64Sentinel = Buffer.from(validDocx);
	zip64Sentinel.writeUInt16LE(0xffff, zip64Sentinel.length - 12);

	for (const archive of [
		lowerVba,
		upperVba,
		vbaData,
		activeX,
		renamedBin,
		commentSpoof,
		payloadSpoof,
		truncatedZip,
		duplicateEocd,
		backslashVba,
		traversalBin,
		zip64Sentinel
	]) {
		assert.equal(
			(
				await contactSchema.safeParseAsync({
					...fixture,
					attachments: [makeDocx(archive)]
				})
			).success,
			false
		);
	}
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

const euMessages = {
	nameRequired: 'Idatzi zure izena.',
	nameMax: 'Izenak gehienez 120 karaktere izan ditzake.',
	emailRequired: 'Idatzi zure email helbidea.',
	emailInvalid: 'Idatzi baliozko email helbide bat.',
	emailMax: 'Email helbideak gehienez 254 karaktere izan ditzake.',
	phoneMax: 'Telefonoak gehienez 32 karaktere izan ditzake.',
	messageRequired: 'Idatzi zure mezua.',
	messageMax: 'Mezuak gehienez 6.000 karaktere izan ditzake.',
	privacyRequired: 'Berretsi pribatutasunari buruzko informazioa jaso duzula.',
	attachmentTooLarge:
		'«{name}» fitxategiak 10 MiB baino gehiago ditu. Aukeratu txikiago bat.',
	attachmentInvalidFile:
		'Ezin da «{name}» erantsi. Erabili hutsik ez dagoen JPG, PNG, PDF, DOC, DOCX edo TXT fitxategi bat, baliozko izenarekin.',
	attachmentMaxCount:
		'Gehienez 3 fitxategi erantsi ditzakezu. Kendu bat beste bat gehitzeko.',
	attachmentMaxTotal:
		'Fitxategiek ezin dute 15 MiB baino gehiago izan guztira. Kendu bat edo aukeratu txikiagoak.',
	attachmentSubmit:
		'Erantsi gehienez 3 JPG, PNG, PDF, DOC, DOCX edo TXT fitxategi: 10 MiB gehienez bakoitzeko eta 15 MiB guztira. Egiaztatu fitxategien formatua ere.',
	attachmentInvalidContent:
		'Erantsitako fitxategiren baten edukia ez dator bat formatuarekin. Erabili baliozko JPG, PNG, PDF, DOC, DOCX edo TXT fitxategiak.',
	validationGeneric:
		'Ezin izan da formularioa baliozkotu. Berrikusi datuak eta saiatu berriro.',
	rateLimit: 'Eskaera gehiegi. Saiatu berriro minutu batzuk barru.',
	deliveryPrefix:
		'Ezin izan da bidalketa baieztatu. Zure testua hemen dago oraindik; saiatu berriro edo',
	deliveryWhatsapp: 'idatzi WhatsApp bidez ({phone}) ↗',
	sending: 'Bidaltzen…',
	delivered:
		'Eskerrik asko. Zure mezua bidali da; lehenbailehen jarriko naiz zurekin harremanetan.',
	validated:
		'Formularioa baliozkotu da. Proba-ingurune honetan ez da emailik bidaltzen.'
};

test('validates all contact form fields client-side including trimmed whitespace and max lengths', () => {
	const emptyErrors = validateContactForm(
		{
			name: '   ',
			email: 'jokin@',
			phone: 'x'.repeat(33),
			message: '\n\t ',
			privacyAcknowledged: false
		},
		euMessages
	);
	assert.deepEqual(emptyErrors, {
		name: euMessages.nameRequired,
		email: euMessages.emailInvalid,
		phone: euMessages.phoneMax,
		message: euMessages.messageRequired,
		privacyAcknowledged: euMessages.privacyRequired
	});

	assert.equal(
		validateContactField('name', 'a'.repeat(121), euMessages),
		euMessages.nameMax
	);
	assert.equal(
		validateContactField('email', '', euMessages),
		euMessages.emailRequired
	);
	assert.equal(
		validateContactField('message', 'a'.repeat(6001), euMessages),
		euMessages.messageMax
	);
	assert.deepEqual(
		validateContactForm(
			{
				name: 'Jokin',
				email: 'jokin@example.com',
				phone: '688 734 113',
				message: 'Lehen hitzordua hartu nahiko nuke.',
				privacyAcknowledged: true
			},
			euMessages
		),
		{}
	);
});

test('maps server 400 input errors to localized field and attachment errors', () => {
	const values = {
		name: '   ',
		email: 'bad-email',
		phone: '1'.repeat(40),
		message: 'x'.repeat(6001),
		privacyAcknowledged: false
	};
	const mapped = mapServerInputErrors(
		{
			fields: {
				name: ['Too small'],
				email: ['Invalid email'],
				phone: ['Too big'],
				message: ['Too big'],
				privacyAcknowledged: ['Invalid literal'],
				attachments: ['Invalid attachment content']
			},
			issues: [
				{ code: 'too_small', path: ['name'], message: 'Too small' },
				{ code: 'invalid_format', path: ['email'], message: 'Invalid email' },
				{ code: 'too_big', path: ['phone'], message: 'Too big' },
				{ code: 'too_big', path: ['message'], message: 'Too big' },
				{
					code: 'invalid_value',
					path: ['privacyAcknowledged'],
					message: 'Invalid literal'
				},
				{
					code: 'custom',
					path: ['attachments', 0],
					message: 'Invalid attachment content'
				}
			]
		},
		values,
		euMessages
	);
	assert.deepEqual(mapped, {
		name: euMessages.nameRequired,
		email: euMessages.emailInvalid,
		phone: euMessages.phoneMax,
		message: euMessages.messageMax,
		privacyAcknowledged: euMessages.privacyRequired,
		attachments: euMessages.attachmentInvalidContent
	});

	const totalSizeMapped = mapServerInputErrors(
		{
			fields: { attachments: ['Attachments exceed total size limit'] },
			issues: [
				{
					code: 'custom',
					path: ['attachments'],
					message: 'Attachments exceed total size limit'
				}
			]
		},
		values,
		euMessages
	);
	assert.equal(totalSizeMapped.attachments, euMessages.attachmentMaxTotal);
});

test('preserves existing aria-describedby tokens when toggling field errors', () => {
	assert.equal(
		mergeDescribedBy('privacy-summary', 'privacy-acknowledged-error'),
		'privacy-summary privacy-acknowledged-error'
	);
	assert.equal(
		mergeDescribedBy(
			'privacy-summary privacy-acknowledged-error',
			'privacy-acknowledged-error'
		),
		'privacy-summary privacy-acknowledged-error'
	);
	assert.equal(
		removeDescribedBy(
			'privacy-summary privacy-acknowledged-error',
			'privacy-acknowledged-error'
		),
		'privacy-summary'
	);
	assert.equal(removeDescribedBy('name-error', 'name-error'), '');
	assert.equal(
		formatMessage(euMessages.deliveryWhatsapp, { phone: '688 734 113' }),
		'idatzi WhatsApp bidez (688 734 113) ↗'
	);
});

test('defines all contact form validation keys in src/i18n/ui.ts for both locales including DOCX', () => {
	const uiSource = readFileSync(
		new URL('../src/i18n/ui.ts', import.meta.url),
		'utf8'
	);
	const requestedKeys = [];
	getContactFormMessages(key => {
		requestedKeys.push(key);
		return key;
	});
	const esIndex = uiSource.indexOf('\tes: {');
	const euIndex = uiSource.indexOf('\teu: {');
	assert.ok(esIndex !== -1 && euIndex > esIndex);
	const esBlock = uiSource.slice(esIndex, euIndex);
	const euBlock = uiSource.slice(euIndex);
	for (const key of requestedKeys) {
		assert.ok(esBlock.includes(`'${key}':`), `Missing es key: ${key}`);
		assert.ok(euBlock.includes(`'${key}':`), `Missing eu key: ${key}`);
	}
	assert.match(
		esBlock,
		/'contact\.form\.error\.attachment-submit':[\s\S]*?JPG, PNG, PDF, DOC, DOCX o TXT/
	);
	assert.match(
		euBlock,
		/'contact\.form\.error\.attachment-submit':[\s\S]*?JPG, PNG, PDF, DOC, DOCX edo TXT/
	);
});

test('applies novalidate only when the contact custom element runs so no-JS users keep native validation', () => {
	const formMarkup = readFileSync(
		new URL('../src/components/forms/ContactForm.astro', import.meta.url),
		'utf8'
	);
	const formScript = readFileSync(
		new URL('../src/components/forms/contact-form.ts', import.meta.url),
		'utf8'
	);
	assert.match(formMarkup, /<form id="contactForm">/);
	assert.doesNotMatch(formMarkup, /<form[^>]*\bnovalidate\b/i);
	assert.match(formScript, /form\.noValidate\s*=\s*true;/);
});

function buildZip(entries, comment = '') {
	const localParts = [];
	const centralParts = [];
	let offset = 0;

	for (const { name, data } of entries) {
		const nameBuf = Buffer.from(name, 'utf8');
		const dataBuf = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');

		const localHeader = Buffer.alloc(30);
		localHeader.writeUInt32LE(0x04034b50, 0);
		localHeader.writeUInt16LE(20, 4);
		localHeader.writeUInt16LE(0x0800, 6);
		localHeader.writeUInt16LE(0, 8);
		localHeader.writeUInt32LE(dataBuf.length, 18);
		localHeader.writeUInt32LE(dataBuf.length, 22);
		localHeader.writeUInt16LE(nameBuf.length, 26);
		localHeader.writeUInt16LE(0, 28);

		localParts.push(localHeader, nameBuf, dataBuf);

		const centralHeader = Buffer.alloc(46);
		centralHeader.writeUInt32LE(0x02014b50, 0);
		centralHeader.writeUInt16LE(20, 4);
		centralHeader.writeUInt16LE(20, 6);
		centralHeader.writeUInt16LE(0x0800, 8);
		centralHeader.writeUInt16LE(0, 10);
		centralHeader.writeUInt32LE(dataBuf.length, 20);
		centralHeader.writeUInt32LE(dataBuf.length, 24);
		centralHeader.writeUInt16LE(nameBuf.length, 28);
		centralHeader.writeUInt16LE(0, 30);
		centralHeader.writeUInt16LE(0, 32);
		centralHeader.writeUInt16LE(0, 34);
		centralHeader.writeUInt32LE(offset, 42);

		centralParts.push(centralHeader, nameBuf);
		offset += localHeader.length + nameBuf.length + dataBuf.length;
	}

	const centralDirectory = Buffer.concat(centralParts);
	const commentBuf = Buffer.from(comment, 'utf8');
	const eocd = Buffer.alloc(22);
	eocd.writeUInt32LE(0x06054b50, 0);
	eocd.writeUInt16LE(0, 4);
	eocd.writeUInt16LE(0, 6);
	eocd.writeUInt16LE(entries.length, 8);
	eocd.writeUInt16LE(entries.length, 10);
	eocd.writeUInt32LE(centralDirectory.length, 12);
	eocd.writeUInt32LE(offset, 16);
	eocd.writeUInt16LE(commentBuf.length, 20);

	return Buffer.concat([...localParts, centralDirectory, eocd, commentBuf]);
}
