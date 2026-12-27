import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { Practitioner } from '../src/config/practitioner.ts';

function loadTsExports(relativePath, exportsExpr, context = {}) {
	const raw = readFileSync(new URL(relativePath, import.meta.url), 'utf8');
	const stripped = stripTypeScriptTypes(raw)
		.replace(/^import\s+[\s\S]*?;\s*$/gm, '')
		.replace(/^export\s+/gm, '');
	return runInNewContext(`${stripped}\n(${exportsExpr});`, context);
}

const { ui } = loadTsExports('../src/i18n/ui.ts', '{ ui }', { Practitioner });

const { SERVICES, getLocalizedAddressLine } = loadTsExports(
	'../src/config/company.ts',
	'{ SERVICES, getLocalizedAddressLine }',
	{
		Prevention: 'prevention.webp',
		Rehab: 'rehab.webp',
		Puncture: 'puncture.webp',
		Interview: 'interview.webp'
	}
);

test('Basque UI dictionary contains no known clinical mistranslations, typos, loanwords, or Spanish toponyms', () => {
	const forbidden = [
		'Guipuzcoan',
		'erorketa berriak',
		'egoerararako',
		'zerbikoalgietatik',
		'Trigger puntuen',
		'historia bakarra aurkezten du',
		'amets pertsonal baten gauzatzea',
		'Gipuzkoaren ongizatearekin konprometituta gaude'
	];

	for (const [key, value] of Object.entries(ui.eu)) {
		for (const bad of forbidden) {
			assert.equal(
				value.includes(bad),
				false,
				`ui.eu['${key}'] must not contain "${bad}"`
			);
		}
	}

	assert.ok(ui.eu['about.journey-text'].includes('zerbikalgiak'));
	assert.ok(ui.eu['about.philosophy-text'].includes('egoerara'));
	assert.ok(ui.eu['service.physio.service-4-text'].includes('puntu gatilloak'));
});

test('OpenGraph image alt translations are localized for both Basque and Spanish', () => {
	assert.equal(
		ui.es['seo.og-image-alt'],
		'Laguntza Fisioterapia - Centro de Fisioterapia en Urnieta, Gipuzkoa'
	);
	assert.equal(
		ui.eu['seo.og-image-alt'],
		'Laguntza Fisioterapia - Fisioterapia Zentroa Urnietan, Gipuzkoan'
	);
	assert.equal(
		ui.eu['seo.og-image-alt'].includes('Centro de Fisioterapia'),
		false
	);
});

test('Basque SERVICES entries do not contain the Spanish toponym Guipuzcoan', () => {
	const euTexts = [
		SERVICES.eu.intro,
		...SERVICES.eu.sections.flatMap(section => [
			section.title,
			section.desc,
			...(section.bullets ?? []).flatMap(bullet => [bullet.title, bullet.desc])
		])
	];

	for (const text of euTexts) {
		assert.equal(
			text.includes('Guipuzcoan'),
			false,
			`SERVICES.eu must not contain "Guipuzcoan": ${text}`
		);
	}
});

test('shared address helper returns localized floor labels for Basque and Spanish', () => {
	assert.equal(getLocalizedAddressLine('eu'), 'Zubitxo Plaza, 3 · 2. etxabea');
	assert.equal(getLocalizedAddressLine('es'), 'Zubitxo Plaza, 3 · Bajo 2');
});

test('Homepage, contact page, and footer use the shared address helper without hardcoded Bajo 2', () => {
	const files = [
		'../src/components/home/Homepage.astro',
		'../src/pages/[lang]/contact.astro',
		'../src/components/core/EditorialFooter.astro'
	];

	for (const file of files) {
		const content = readFileSync(new URL(file, import.meta.url), 'utf8');
		assert.ok(
			content.includes('getLocalizedAddressLine(lang)'),
			`${file} must render the address using getLocalizedAddressLine(lang)`
		);
		assert.equal(
			content.includes('Bajo 2'),
			false,
			`${file} must not hardcode "Bajo 2"`
		);
	}
});

test('OpenGraph component reads localized image alt text via getLocalizedSeoMetadata instead of hardcoding Spanish', () => {
	const content = readFileSync(
		new URL('../src/components/head/OpenGraph.astro', import.meta.url),
		'utf8'
	);

	assert.ok(content.includes('getLocalizedSeoMetadata(lang)'));
	assert.equal(
		content.includes('Centro de Fisioterapia en Urnieta, Gipuzkoa'),
		false,
		'OpenGraph.astro must not hardcode Spanish image alt text'
	);
	assert.ok(
		content.includes('property="og:image:alt" content={seoMetadata.ogImageAlt}')
	);
	assert.ok(
		content.includes(
			'name="twitter:image:alt" content={seoMetadata.ogImageAlt}'
		)
	);
});
