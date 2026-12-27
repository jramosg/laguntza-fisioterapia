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

async function loadTreatments() {
	const raw = readFileSync(resolve(rootDir, 'src/config/treatments.ts'), 'utf8')
		.replace(/^import\s+[^;]+;\r?\n/gm, '')
		.replace(/image:\s*\w+/g, 'image: null')
		.replace(/introImage:\s*\w+/g, 'introImage: null');
	const js = stripTypeScriptTypes(raw);
	const encoded = Buffer.from(js, 'utf8').toString('base64');
	return import(`data:text/javascript;base64,${encoded}`);
}

const { treatments } = await loadTreatments();

const ACTIVE_UI_KEYS = [
	'about.journey-text',
	'about.philosophy-text',
	'about.community-text',
	'service.location-title',
	'service.location-text'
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

test('migrated service copy in src/config/treatments.ts follows solo-voice and plain-copy rules', () => {
	const failures = [];
	const auditedSlugs = [
		'fisioterapia-gipuzkoa',
		'osteopatia-gipuzkoa',
		'neuromodulacion-gipuzkoa'
	];

	for (const slug of auditedSlugs) {
		const treatment = treatments.find(item => item.slug === slug);
		assert.ok(
			treatment,
			`Missing treatment ${slug} in src/config/treatments.ts`
		);

		for (const lang of ['es', 'eu']) {
			const copy = treatment.copy[lang];
			const fields = [
				['seoTitle', copy.seoTitle],
				['seoDescription', copy.seoDescription],
				['heroTitle', copy.heroTitle],
				['heroSubtitle', copy.heroSubtitle],
				['whatIsTitle', copy.whatIsTitle],
				['whatIsText', copy.whatIsText],
				['forWhomTitle', copy.forWhomTitle],
				...copy.forWhom.flatMap((item, index) => [
					[`forWhom[${index}].title`, item.title],
					[`forWhom[${index}].text`, item.text]
				]),
				['goalsTitle', copy.goalsTitle],
				...copy.goals.map((goal, index) => [`goals[${index}]`, goal]),
				['card', copy.card]
			];

			for (const [field, value] of fields) {
				const violations = auditCopyString(value, lang);
				if (violations.length > 0) {
					failures.push(`${slug}.${lang}.${field}: ${violations.join(', ')}`);
				}
			}
		}
	}

	assert.deepEqual(failures, []);
});

test('neuromodulacion-gipuzkoa copy only references credentials present in practitioner.ts', () => {
	const neuromod = treatments.find(
		item => item.slug === 'neuromodulacion-gipuzkoa'
	);
	assert.ok(neuromod, 'Missing neuromodulacion-gipuzkoa in treatments.ts');

	const unverifiedPattern =
		/\b(?:ecograf[ií]\w*|ecoguiad\w*|ekograf\w*|ekogidat\w*)\b/i;

	for (const lang of ['es', 'eu']) {
		const serialized = JSON.stringify(neuromod.copy[lang]);
		assert.doesNotMatch(
			serialized,
			unverifiedPattern,
			`neuromodulacion-gipuzkoa (${lang}) must not claim unverified ultrasound credentials`
		);
		assert.ok(
			serialized.includes('COFPV 3618'),
			`neuromodulacion-gipuzkoa (${lang}) should cite verified COFPV 3618 registration`
		);
	}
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
