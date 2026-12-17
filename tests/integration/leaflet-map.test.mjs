import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const distClient = path.resolve('dist/client');
const base = 'http://127.0.0.1:4397';
let server;
let logs = '';

before(async () => {
	const runtimeEnv = {
		...process.env,
		NODE_ENV: 'production',
		HOST: '127.0.0.1',
		PORT: '4397',
		EMAIL_ENABLED: 'false'
	};
	delete runtimeEnv.NODE_TEST_CONTEXT;
	server = spawn(process.execPath, ['dist/server/entry.mjs'], {
		env: runtimeEnv,
		stdio: ['ignore', 'pipe', 'pipe']
	});
	server.stdout.on('data', data => {
		logs += data;
	});
	server.stderr.on('data', data => {
		logs += data;
	});
	for (let attempt = 0; attempt < 100; attempt++) {
		if (server.exitCode !== null) throw new Error(logs);
		try {
			const response = await fetch(`${base}/health/`, {
				signal: AbortSignal.timeout(1000),
				headers: { Connection: 'close' }
			});
			if (response.status === 200) return;
		} catch (error) {
			if (attempt === 99) logs += String(error);
			await delay(100);
		}
	}
	throw new Error(`Runtime did not start: ${logs}`);
});

after(async () => {
	if (!server || server.exitCode !== null) return;
	server.kill('SIGTERM');
	await once(server, 'exit');
});

for (const lang of ['es', 'eu']) {
	test(`/${lang}/contact/ omits inlined Leaflet CSS and defers the Leaflet JS bundle`, async () => {
		const response = await fetch(`${base}/${lang}/contact/`);
		assert.equal(response.status, 200, `/${lang}/contact/ should return 200`);

		const html = await response.text();
		assert.match(html, /<leaflet-map\b/);

		// Ensure Leaflet CSS rules are not inlined into the initial contact HTML.
		assert.equal(
			html.includes('.leaflet-pane'),
			false,
			`/${lang}/contact/ should not inline .leaflet-pane rules`
		);
		assert.equal(
			html.includes('.leaflet-tile-pane'),
			false,
			`/${lang}/contact/ should not inline .leaflet-tile-pane rules`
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
			`/${lang}/contact/ should reference the LeafletMap loader script`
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
