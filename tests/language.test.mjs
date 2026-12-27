import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { resolve } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { negotiateLanguage } from '../src/i18n/negotiation.ts';
import { Practitioner } from '../src/config/practitioner.ts';

const rootDir = resolve(import.meta.dirname, '..');
const practitionerUrl = pathToFileURL(
	resolve(rootDir, 'src/config/practitioner.ts')
).href;
const rawUi = readFileSync(
	resolve(rootDir, 'src/i18n/ui.ts'),
	'utf8'
).replaceAll("'@config/practitioner'", JSON.stringify(practitionerUrl));
const { ui } = await import(
	`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(rawUi), 'utf8').toString('base64')}`
);

test('a valid manual choice takes priority over browser preferences', () => {
	assert.equal(negotiateLanguage('es', 'eu,es;q=0.5'), 'es');
	assert.equal(negotiateLanguage('eu', 'es-ES,en;q=0.5'), 'eu');
});
test('selects the supported language with the greatest quality', () => {
	assert.equal(negotiateLanguage(undefined, 'en-US,es;q=0.7,eu;q=0.9'), 'eu');
	assert.equal(negotiateLanguage(undefined, 'eu;q=0.3,es-ES;q=0.8'), 'es');
});
test('accepts regional tags, case differences and equal-priority ordering', () => {
	assert.equal(negotiateLanguage(undefined, 'EU-ES,es'), 'eu');
	assert.equal(negotiateLanguage(undefined, 'es,eu'), 'es');
});
test('ignores invalid saved choices and excluded or malformed weights', () => {
	assert.equal(negotiateLanguage('/external', 'eu;q=0,es;q=1'), 'es');
	assert.equal(negotiateLanguage('invalid', 'es;q=no,eu;q=0.5'), 'eu');
	assert.equal(negotiateLanguage(undefined, 'es;q=2,eu;q=0.2'), 'eu');
});
test('defaults to Spanish for missing or unsupported browser languages', () => {
	for (const header of [null, '', 'en-US,fr;q=0.9', '*', 'eu;q=0,es;q=0']) {
		assert.equal(negotiateLanguage(undefined, header), 'es');
	}
});
test('ui dictionaries share the exact same key set across es and eu', () => {
	const esKeys = Object.keys(ui.es).sort();
	const euKeys = Object.keys(ui.eu).sort();
	assert.deepEqual(euKeys, esKeys);
});
test('Consulta3D defines matching room and legend counts across es, eu, and labelPos', () => {
	const source = readFileSync(
		new URL('../src/components/Consulta3D.astro', import.meta.url),
		'utf8'
	);
	const copyMatch = source.match(/const COPY = (\{[\s\S]*?\n\t\});/);
	assert.ok(copyMatch, 'Expected COPY definition in Consulta3D.astro');
	const copy = new Function(`return ${copyMatch[1]};`)();
	const labelPosMatch = source.match(
		/const labelPos = (\[[\s\S]*?\n\t\t\t\t\]);/
	);
	assert.ok(labelPosMatch, 'Expected labelPos definition in Consulta3D.astro');
	const labelPos = new Function(`return ${labelPosMatch[1]};`)();

	assert.equal(labelPos.length, 5);
	assert.equal(copy.es.rooms.length, labelPos.length);
	assert.equal(copy.eu.rooms.length, labelPos.length);
	assert.equal(copy.es.legend.length, labelPos.length);
	assert.equal(copy.eu.legend.length, labelPos.length);
});
test('Basque domain models do not leak Spanish or English labels', () => {
	const companySource = readFileSync(
		new URL('../src/config/company.ts', import.meta.url),
		'utf8'
	);
	assert.match(
		companySource,
		/eu:\s*'Zubitxo Plaza, 3, 2\. etxabea, 20130 Urnieta, Gipuzkoa'/
	);
	assert.doesNotMatch(companySource, /Guipuzcoan/);
	assert.doesNotMatch(Practitioner.sportsRole.eu, /Universidad de Deusto/);
	assert.doesNotMatch(Practitioner.qualifications[0].eu, /\bUPNA\b/);
	assert.match(Practitioner.qualifications[0].eu, /\bNUP\b/);
	assert.doesNotMatch(JSON.stringify(ui.eu), /\bUPNA\b/);

	const leafletSource = readFileSync(
		new URL('../src/components/LeafletMap.astro', import.meta.url),
		'utf8'
	);
	assert.doesNotMatch(leafletSource, /\bcontributors\b/);
});
