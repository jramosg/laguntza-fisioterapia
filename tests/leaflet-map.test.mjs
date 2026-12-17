import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const source = readFileSync(
	new URL('../src/components/LeafletMap.astro', import.meta.url),
	'utf8'
);

test('LeafletMap.astro defers Leaflet JS and CSS with dynamic imports', () => {
	assert.doesNotMatch(
		source,
		/^\s*import\s+['"]leaflet\/dist\/leaflet\.css['"]/m
	);
	assert.doesNotMatch(source, /^\s*import\s+L\b/m);
	assert.match(source, /import\(['"]leaflet['"]\)/);
	assert.match(source, /leaflet\/dist\/leaflet\.css\?url/);
});

test('LeafletMap.astro observes viewport proximity, handles interaction triggers, and cleans up safely', () => {
	assert.match(source, /IntersectionObserver/);
	assert.match(source, /rootMargin:\s*['"]300px 0px['"]/);
	assert.match(source, /addEventListener\(['"]click['"]/);
	assert.match(source, /addEventListener\(['"]focusin['"]/);
	assert.match(source, /new AbortController\(\)/);
	assert.match(source, /this\.isConnected/);
	assert.match(source, /this\.observer\?\.disconnect\(\)/);
	assert.match(source, /this\.lifecycle\?\.abort\(\)/);
});
