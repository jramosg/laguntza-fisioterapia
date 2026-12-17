import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import config from '../astro.config.mjs';

test('prefetch uses hover strategy instead of viewport', () => {
	assert.notEqual(config.prefetch?.defaultStrategy, 'viewport');
	assert.equal(config.prefetch?.defaultStrategy, 'hover');
});

test('templates disable prefetch on SSR legal links', () => {
	const footer = readFileSync(
		'src/components/core/EditorialFooter.astro',
		'utf8'
	);
	assert.match(
		footer,
		/<a\b[^>]*href=\{`\/\$\{lang\}\/legal\/`\}[^>]*data-astro-prefetch="false"/
	);

	const legalDocument = readFileSync('src/layouts/LegalDocument.astro', 'utf8');
	assert.match(
		legalDocument,
		/data-astro-prefetch=\{document\.id === 'legal' \? 'false' : undefined\}/
	);
});
