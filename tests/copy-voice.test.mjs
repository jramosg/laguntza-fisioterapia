import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { resolve } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const rootDir = resolve(import.meta.dirname, '..');
const practitionerUrl = pathToFileURL(
	resolve(rootDir, 'src/config/practitioner.ts')
).href;

async function loadTsModule(relativePath) {
	const raw = readFileSync(resolve(rootDir, relativePath), 'utf8').replaceAll(
		"'@config/practitioner'",
		JSON.stringify(practitionerUrl)
	);
	const js = stripTypeScriptTypes(raw);
	const encoded = Buffer.from(js, 'utf8').toString('base64');
	return import(`data:text/javascript;base64,${encoded}`);
}

const { ui } = await loadTsModule('src/i18n/ui.ts');
const { getFaq } = await loadTsModule('src/config/faq.ts');

const ACTIVE_UI_KEYS = [
	'about.journey-text',
	'about.philosophy-text',
	'about.community-text',
	'service.location-title',
	'service.location-text',
	'service.osteopathy.seo-title',
	'service.osteopathy.seo-description',
	'service.osteopathy.hero-title',
	'service.osteopathy.hero-subtitle',
	'service.osteopathy.what-is-title',
	'service.osteopathy.what-is-text',
	'service.osteopathy.benefits-title',
	'service.osteopathy.benefit-1',
	'service.osteopathy.benefit-2',
	'service.osteopathy.benefit-3',
	'service.osteopathy.benefit-4',
	'service.osteopathy.conditions-title',
	'service.osteopathy.condition-1-title',
	'service.osteopathy.condition-1-text',
	'service.osteopathy.condition-2-title',
	'service.osteopathy.condition-2-text',
	'service.osteopathy.condition-3-title',
	'service.osteopathy.condition-3-text',
	'service.osteopathy.condition-4-title',
	'service.osteopathy.condition-4-text',
	'service.physio.seo-title',
	'service.physio.seo-description',
	'service.physio.hero-title',
	'service.physio.hero-subtitle',
	'service.physio.what-is-title',
	'service.physio.what-is-text',
	'service.physio.services-title',
	'service.physio.service-1-title',
	'service.physio.service-1-text',
	'service.physio.service-2-title',
	'service.physio.service-2-text',
	'service.physio.service-3-title',
	'service.physio.service-3-text',
	'service.physio.service-4-title',
	'service.physio.service-4-text',
	'service.physio.why-title',
	'service.physio.benefits-title',
	'service.physio.benefit-1',
	'service.physio.benefit-2',
	'service.physio.benefit-3',
	'service.physio.benefit-4',
	'service.physio.benefit-5',
	'service.common.sessions-title',
	'service.common.safety-title',
	'service.common.local-title',
	'service.common.local-text',
	'service.common.faq-title',
	'service.common.first-visit-q',
	'service.common.first-visit-a',
	'service.common.pain-q',
	'service.common.pain-a',
	'service.common.insurance-q',
	'service.common.insurance-a',
	'service.physio.deep-text',
	'service.physio.session-title',
	'service.physio.session-1-title',
	'service.physio.session-1-text',
	'service.physio.session-2-title',
	'service.physio.session-2-text',
	'service.physio.session-3-title',
	'service.physio.session-3-text',
	'service.physio.session-4-title',
	'service.physio.session-4-text',
	'service.physio.sessions-text',
	'service.physio.safety-text',
	'service.physio.faq-1-q',
	'service.physio.faq-1-a',
	'service.physio.faq-2-q',
	'service.physio.faq-2-a',
	'service.physio.faq-3-q',
	'service.physio.faq-3-a',
	'service.osteopathy.deep-text',
	'service.osteopathy.session-title',
	'service.osteopathy.session-1-title',
	'service.osteopathy.session-1-text',
	'service.osteopathy.session-2-title',
	'service.osteopathy.session-2-text',
	'service.osteopathy.session-3-title',
	'service.osteopathy.session-3-text',
	'service.osteopathy.session-4-title',
	'service.osteopathy.session-4-text',
	'service.osteopathy.sessions-text',
	'service.osteopathy.safety-text',
	'service.osteopathy.faq-1-q',
	'service.osteopathy.faq-1-a',
	'service.osteopathy.faq-2-q',
	'service.osteopathy.faq-2-a',
	'service.osteopathy.faq-3-q',
	'service.osteopathy.faq-3-a'
];

// Schedule FAQ entry legitimately uses colons after weekday labels (e.g. "Lunes y miércoles: 08:00–13:30").
const ALLOW_SCHEDULE_COLONS_FAQ_INDEX = new Set([2]);

const PLURAL_PRONOUN_PATTERNS = {
	es: [
		/\bestamos\b/i,
		/\bofrecemos\b/i,
		/\btratamos\b/i,
		/\bnuestro\s+centro\b/i,
		/\bnuestros\s+servicios\b/i,
		/\bnuestra\s+consulta\b/i,
		/\best[aá]is\b/i,
		/\bofrec[eé]is\b/i,
		/\batend[eé]is\b/i,
		/\btrabaj[aá]is\b/i,
		/\belegirnos\b/i,
		/\bcreemos\b/i,
		/\bcombinamos\b/i
	],
	eu: [
		/\bgaude\b/i,
		/\bgure\s+zentroa\b/i,
		/\bgure\s+fisioterapia\b/i,
		/\beskaintzen\s+ditugu\b/i,
		/\beskaintzen\s+dituzue\b/i,
		/\beskaintzen\s+dugu\b/i,
		/\btratatzen\s+ditugu\b/i,
		/\bkonbinatzen\s+ditugu\b/i,
		/\bsinesten\s+dugu\b/i,
		/\blan\s+egiten\s+duzue\b/i,
		/\baukeratu\s+gu\b/i
	]
};

const BANNED_CLICHE_PATTERNS = [
	/razonamiento\s+cl[ií]nico\s+riguroso/i,
	/exploraci[oó]n\s+exhaustiva/i,
	/materializaci[oó]n\s+de\s+un\s+sue[nñ]o\s+personal/i,
	/tratamiento\s+integral\s+del\s+cuerpo\s+para\s+restaurar\s+tu\s+equilibrio\s+y\s+bienestar/i,
	/planificaci[oó]n\s+rigurosa/i,
	/enfoque\s+global\s+del\s+cuerpo\s+para\s+restaurar\s+el\s+equilibrio/i,
	/arrazoiketa\s+kliniko\s+zorrotz/i,
	/azterketa\s+sakon/i,
	/amets\s+pertsonal\s+baten\s+gauzatzea/i,
	/gorputzaren\s+tratamendu\s+integrala\s+zure\s+oreka\s+eta\s+ongizatea\s+berreskuratzeko/i,
	/plangintzarik\s+zorrotzena/i
];

const FORMULAIC_CONTRAST_PATTERNS = [
	/\bno\s+es\s+s[oó]lo\b/i,
	/\bno\s+limitarme\s+a\s+tratar\s+s[oó]lo\b/i,
	/\bez\s+da\s+soilik\b/i,
	/\bez\s+sintoma\s+soilik\b/i
];

const BASQUE_DEFECT_PATTERNS = [
	/\begoerararako\b/i,
	/\bzerbikoalgi/i,
	/\berorketa\s+berriak\b/i,
	/\btrigger\s+puntuen\b/i
];

function hasMidSentenceColon(text) {
	// Strip clock times (e.g. 08:00) and URL schemes (e.g. https:) before checking for colons.
	const cleaned = text
		.replace(/\b\d{1,2}:\d{2}\b/g, '')
		.replace(/\bhttps?:/gi, '');
	return /:\s+\S/.test(cleaned);
}

function auditCopyString(text, lang, { allowScheduleColons = false } = {}) {
	const violations = [];

	for (const pattern of PLURAL_PRONOUN_PATTERNS[lang]) {
		const match = text.match(pattern);
		if (match) {
			violations.push(`corporate plural pronoun "${match[0]}"`);
		}
	}

	for (const pattern of BANNED_CLICHE_PATTERNS) {
		const match = text.match(pattern);
		if (match) {
			violations.push(`banned cliche "${match[0]}"`);
		}
	}

	for (const pattern of FORMULAIC_CONTRAST_PATTERNS) {
		const match = text.match(pattern);
		if (match) {
			violations.push(`formulaic contrast "${match[0]}"`);
		}
	}

	if (lang === 'eu') {
		for (const pattern of BASQUE_DEFECT_PATTERNS) {
			const match = text.match(pattern);
			if (match) {
				violations.push(`Basque copy defect "${match[0]}"`);
			}
		}
	}

	if (!allowScheduleColons && hasMidSentenceColon(text)) {
		violations.push('mid-sentence colon');
	}

	return violations;
}

test('rewritten active Spanish and Basque ui.ts keys follow solo-voice and plain-copy rules', () => {
	const failures = [];

	for (const lang of ['es', 'eu']) {
		for (const key of ACTIVE_UI_KEYS) {
			const value = ui[lang][key];
			assert.equal(
				typeof value,
				'string',
				`Missing expected key ${lang}.${key} in src/i18n/ui.ts`
			);
			const violations = auditCopyString(value, lang);
			if (violations.length > 0) {
				failures.push(`${lang}.${key}: ${violations.join(', ')}`);
			}
		}
	}

	assert.deepEqual(failures, []);
});

test('all FAQ entries in src/config/faq.ts match solo-practitioner voice and preserve clinical details', () => {
	const failures = [];

	for (const lang of ['es', 'eu']) {
		const entries = getFaq(lang);
		assert.ok(
			entries.length >= 6,
			`Expected at least 6 FAQ entries for ${lang}`
		);

		entries.forEach((entry, index) => {
			const allowScheduleColons = ALLOW_SCHEDULE_COLONS_FAQ_INDEX.has(index);
			for (const field of ['q', 'a']) {
				const violations = auditCopyString(entry[field], lang, {
					allowScheduleColons
				});
				if (violations.length > 0) {
					failures.push(
						`faq[${index}].${field} (${lang}): ${violations.join(', ')}`
					);
				}
			}
		});

		const combined = entries.map(item => `${item.q} ${item.a}`).join(' ');
		assert.ok(
			combined.includes('Zubitxo Plaza 3'),
			`${lang} FAQ must preserve clinic address`
		);
		assert.ok(
			combined.includes('20130 Urnieta'),
			`${lang} FAQ must preserve postal code and town`
		);
		assert.ok(
			combined.includes('943 036 070'),
			`${lang} FAQ must preserve phone number`
		);
		assert.ok(
			combined.includes('688 734 113'),
			`${lang} FAQ must preserve WhatsApp number`
		);
		assert.ok(
			combined.includes('info@laguntzafisioterapia.com'),
			`${lang} FAQ must preserve email address`
		);
		assert.ok(
			combined.includes('3618'),
			`${lang} FAQ must preserve COFPV registration number`
		);
	}

	assert.deepEqual(failures, []);
});

test('voice auditor flags introduced corporate plural pronouns, banned cliches, contrasts, and mid-sentence colons', () => {
	assert.ok(
		auditCopyString('Estamos en Urnieta y ofrecemos fisioterapia.', 'es')
			.length >= 2
	);
	assert.ok(
		auditCopyString(
			'Zubitxo Plazan gaude eta zerbitzuak eskaintzen ditugu.',
			'eu'
		).length >= 2
	);
	assert.ok(
		auditCopyString(
			'Cada caso requiere una exploración exhaustiva y razonamiento clínico riguroso.',
			'es'
		).length >= 2
	);
	assert.ok(
		auditCopyString(
			'El éxito no es solo eliminar el dolor: es recuperar movilidad.',
			'es'
		).length >= 2
	);
	assert.ok(
		auditCopyString(
			'Tratamendua ez da soilik mina ezabatzea: mugikortasuna berreskuratzea da.',
			'eu'
		).length >= 2
	);
	assert.ok(
		auditCopyString('Trigger puntuen tratamendua egoerararako.', 'eu').length >=
			2
	);
	assert.deepEqual(
		auditCopyString('Lunes y miércoles: 08:00–13:30.', 'es', {
			allowScheduleColons: true
		}),
		[]
	);
});
