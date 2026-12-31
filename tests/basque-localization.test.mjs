import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

function loadTsExports(relativePath, exportsExpr, context = {}) {
	const raw = readFileSync(new URL(relativePath, import.meta.url), 'utf8');
	const stripped = stripTypeScriptTypes(raw)
		.replace(/^import\s+[\s\S]*?;\s*$/gm, '')
		.replace(/^export\s+/gm, '');
	return runInNewContext(`${stripped}\n(${exportsExpr});`, context);
}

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
