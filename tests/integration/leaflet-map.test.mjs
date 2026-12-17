import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const distClient = path.resolve('dist/client');

for (const lang of ['es', 'eu']) {
	test(`${lang}/contact/index.html omits inlined Leaflet CSS and defers the Leaflet JS bundle`, () => {
		const htmlPath = path.join(distClient, lang, 'contact', 'index.html');
		assert.equal(existsSync(htmlPath), true, `${htmlPath} should exist`);

		const html = readFileSync(htmlPath, 'utf8');
		assert.match(html, /<leaflet-map\b/);

		// Ensure Leaflet CSS rules are not inlined into the initial contact HTML.
		assert.equal(
			html.includes('.leaflet-pane'),
			false,
			`${lang}/contact/index.html should not inline .leaflet-pane rules`
		);
		assert.equal(
			html.includes('.leaflet-tile-pane'),
			false,
			`${lang}/contact/index.html should not inline .leaflet-tile-pane rules`
		);

		const scriptSrcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(
			match => match[1]
		);
		assert.ok(scriptSrcs.length > 0, 'contact page should include scripts');

		let totalInitialJs = 0;
		let leafletLoaderScript;
		let leafletLoaderSize = 0;

		for (const src of scriptSrcs) {
			const scriptPath = path.join(distClient, src.replace(/^\//, ''));
			const size = statSync(scriptPath).size;
			totalInitialJs += size;
			if (src.includes('LeafletMap')) {
				leafletLoaderScript = readFileSync(scriptPath, 'utf8');
				leafletLoaderSize = size;
			}
		}

		assert.ok(
			leafletLoaderScript,
			`${lang}/contact/index.html should reference the LeafletMap loader script`
		);
		// Baseline LeafletMap eager bundle was 149,994 bytes; the lazy loader should be tiny.
		assert.ok(
			leafletLoaderSize < 10_000,
			`expected LeafletMap loader script to be < 10 KB, got ${leafletLoaderSize} bytes`
		);
		// Baseline total contact page JS was 181,236 bytes.
		assert.ok(
			totalInitialJs < 50_000,
			`expected total initial contact JS to be < 50 KB, got ${totalInitialJs} bytes`
		);

		// Verify the loader references a split Leaflet chunk and Leaflet CSS asset.
		assert.match(leafletLoaderScript, /leaflet[^"']*\.js/i);
		assert.match(leafletLoaderScript, /leaflet[^"']*\.css/i);
	});
}
