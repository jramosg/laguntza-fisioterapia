import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const base = 'http://127.0.0.1:4399';
let server;
let logs = '';
let ipCounter = 1;
function nextIp() {
	return `198.51.100.${ipCounter++}`;
}
before(async () => {
	const runtimeEnv = {
		...process.env,
		NODE_ENV: 'production',
		HOST: '127.0.0.1',
		PORT: '4399',
		EMAIL_ENABLED: 'false',
		RESEND_API_KEY: '',
		FROM_EMAIL: '',
		COMPANY_EMAIL: ''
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
			const body = await response.text();
			if (response.status !== 200 || !body.startsWith('{')) {
				throw new Error(
					`Health returned ${response.status} at ${response.url}: ${body.slice(0, 200)}`
				);
			}
			assert.equal(JSON.parse(body).emailEnabled, false);
			return;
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

test('the root negotiates language, respects the manual cookie and preserves query parameters', async () => {
	for (const [headers, expected] of [
		[{ 'Accept-Language': 'eu-ES,es;q=0.8' }, 'eu'],
		[{ 'Accept-Language': 'eu', Cookie: 'laguntza-language=es' }, 'es'],
		[{ 'Accept-Language': 'es', Cookie: 'laguntza-language=eu' }, 'eu'],
		[{ 'Accept-Language': 'en-US' }, 'es']
	]) {
		const response = await fetch(`${base}/?utm_source=check`, {
			redirect: 'manual',
			headers
		});
		assert.equal(response.status, 302);
		assert.equal(
			response.headers.get('location'),
			`/${expected}/?utm_source=check`
		);
		assert.match(response.headers.get('cache-control'), /private.*no-store/);
		assert.match(response.headers.get('vary'), /Cookie/);
		assert.match(response.headers.get('vary'), /Accept-Language/);
	}
});
test('localized URLs keep their language regardless of cookies and browser preferences', async () => {
	const response = await fetch(`${base}/eu/services/`, {
		redirect: 'manual',
		headers: { 'Accept-Language': 'es', Cookie: 'laguntza-language=es' }
	});
	assert.equal(response.status, 200);
	assert.match(await response.text(), /<html[^>]+lang="eu"/);
});
test('the action validates a form while delivery is disabled without requiring API credentials', async () => {
	const form = makeForm();
	form.set('EMAIL_ENABLED', 'true');
	form.append(
		'attachments',
		new File(['%PDF-1.7\npreview'], 'sample.pdf', { type: 'application/pdf' })
	);
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base, 'X-Forwarded-For': nextIp() },
		body: form
	});
	assert.equal(response.status, 200);
	const result = await response.text();
	assert.match(result, /delivered/);
	assert.match(result, /false|-1/);
});
test('the action rejects malformed submissions, invalid attachments and the honeypot', async () => {
	for (const changes of [{ email: 'bad' }, { name: '' }, { website: 'spam' }]) {
		const form = makeForm();
		for (const [key, value] of Object.entries(changes)) form.set(key, value);
		const response = await fetch(`${base}/_actions/contact/`, {
			method: 'POST',
			headers: { Origin: base, 'X-Forwarded-For': nextIp() },
			body: form
		});
		assert.equal(response.status, 400);
	}
	const form = makeForm();
	form.append('attachments', new File(['test'], 'bad.exe'));
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base, 'X-Forwarded-For': nextIp() },
		body: form
	});
	assert.equal(response.status, 400);
});
test('the action rejects missing or invalid privacy acknowledgement', async () => {
	for (const value of [null, 'false', 'on']) {
		const form = makeForm();
		if (value === null) form.delete('privacyAcknowledged');
		else form.set('privacyAcknowledged', value);
		const response = await fetch(`${base}/_actions/contact/`, {
			method: 'POST',
			headers: { Origin: base, 'X-Forwarded-For': nextIp() },
			body: form
		});
		assert.equal(response.status, 400);
	}
});
test('accepts a 6 MiB attachment above the previous file and Astro body limits', async () => {
	const form = makeForm();
	form.append(
		'attachments',
		new File(['%PDF-1.7\n', new Uint8Array(6 * 1024 * 1024)], 'large.pdf', {
			type: 'application/pdf'
		})
	);
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base, 'X-Forwarded-For': nextIp() },
		body: form
	});
	assert.equal(response.status, 200);
});
test('rejects executable content disguised as an allowed attachment', async () => {
	const form = makeForm();
	form.append(
		'attachments',
		new File(['MZ fake executable'], 'invoice.pdf', { type: 'application/pdf' })
	);
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base, 'X-Forwarded-For': nextIp() },
		body: form
	});
	assert.equal(response.status, 400);
});
test('rejects request bodies exceeding the configured 16 MiB limit', async () => {
	const form = makeForm();
	form.append(
		'attachments',
		new File([new Uint8Array(16 * 1024 * 1024)], 'oversized.pdf', {
			type: 'application/pdf'
		})
	);
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base, 'X-Forwarded-For': nextIp() },
		body: form
	});
	assert.equal(response.status, 413);
});
test('the action rejects cross-origin form submissions', async () => {
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: 'https://other.example', 'X-Forwarded-For': nextIp() },
		body: makeForm()
	});
	assert.equal(response.status, 403);
});
test('accepts the validated HTTPS origin forwarded by Nginx', async () => {
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: {
			Host: 'test.laguntzafisioterapia.com',
			'X-Forwarded-Host': 'test.laguntzafisioterapia.com',
			'X-Forwarded-Proto': 'https',
			'X-Forwarded-For': nextIp(),
			Origin: 'https://test.laguntzafisioterapia.com'
		},
		body: makeForm()
	});
	assert.equal(response.status, 200);
});
test('rate limits contact submissions before decoding attachments even when delivery is disabled', async () => {
	const ip = nextIp();
	const warmup = [];
	for (let i = 0; i < 3; i++) {
		const res = await fetch(`${base}/_actions/contact/`, {
			method: 'POST',
			headers: { Origin: base, 'X-Forwarded-For': ip },
			body: makeForm()
		});
		warmup.push(res.status);
	}
	assert.deepEqual(warmup, [200, 200, 429]);

	const form = makeForm();
	form.set('requestId', 'not-a-uuid');
	form.set('website', 'honeypot-filled');
	const invalidTxt = new Uint8Array(128 * 1024);
	invalidTxt.fill(0x61);
	invalidTxt[invalidTxt.length - 1] = 0x00;
	form.append(
		'attachments',
		new File([invalidTxt], 'invalid-1.txt', { type: 'text/plain' })
	);
	const blocked = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base, 'X-Forwarded-For': ip },
		body: form
	});
	assert.equal(blocked.status, 429);
	const body = await blocked.text();
	assert.match(body, /TOO_MANY_REQUESTS/);
	assert.doesNotMatch(body, /Invalid attachment content/);
});
test('keeps peak RSS well below 256 MiB under a 10-request burst from a rate-limited IP', async () => {
	const burstPort = '4398';
	const burstBase = `http://127.0.0.1:${burstPort}`;
	const burstEnv = {
		...process.env,
		NODE_ENV: 'production',
		NODE_OPTIONS: '--max-old-space-size=96',
		HOST: '127.0.0.1',
		PORT: burstPort,
		EMAIL_ENABLED: 'true',
		RESEND_API_KEY: '',
		FROM_EMAIL: '',
		COMPANY_EMAIL: ''
	};
	delete burstEnv.NODE_TEST_CONTEXT;
	const burstServer = spawn(process.execPath, ['dist/server/entry.mjs'], {
		env: burstEnv,
		stdio: ['ignore', 'pipe', 'pipe']
	});
	try {
		for (let attempt = 0; attempt < 100; attempt++) {
			if (burstServer.exitCode !== null)
				throw new Error('Burst test runtime exited early');
			try {
				const res = await fetch(`${burstBase}/health/`, {
					signal: AbortSignal.timeout(1000),
					headers: { Connection: 'close' }
				});
				if (res.status === 200) break;
			} catch {
				await delay(100);
			}
		}
		const ip = '203.0.113.42';
		const warmup = [];
		for (let i = 0; i < 3; i++) {
			const res = await fetch(`${burstBase}/_actions/contact/`, {
				method: 'POST',
				headers: { Origin: burstBase, 'X-Forwarded-For': ip },
				body: makeForm()
			});
			warmup.push(res.status);
		}
		assert.deepEqual(warmup, [503, 503, 429]);

		const payload = new Uint8Array(Math.floor(7.5 * 1024 * 1024));
		payload.fill(0x61);
		payload[payload.length - 1] = 0x00;

		const checkForm = makeForm();
		checkForm.set('requestId', 'not-a-uuid');
		checkForm.set('website', 'honeypot-filled');
		checkForm.append(
			'attachments',
			new File([payload], 'a.txt', { type: 'text/plain' })
		);
		checkForm.append(
			'attachments',
			new File([payload], 'b.txt', { type: 'text/plain' })
		);
		const gated = await fetch(`${burstBase}/_actions/contact/`, {
			method: 'POST',
			headers: { Origin: burstBase, 'X-Forwarded-For': ip },
			body: checkForm
		});
		assert.equal(gated.status, 429);
		assert.doesNotMatch(await gated.text(), /Invalid attachment content/);

		const results = await Promise.all(
			Array.from({ length: 10 }, async (_, index) => {
				const form = makeForm();
				form.set('requestId', 'not-a-uuid');
				form.set('website', 'honeypot-filled');
				form.append(
					'attachments',
					new File([payload], `burst-${index}-a.txt`, { type: 'text/plain' })
				);
				form.append(
					'attachments',
					new File([payload], `burst-${index}-b.txt`, { type: 'text/plain' })
				);
				const res = await fetch(`${burstBase}/_actions/contact/`, {
					method: 'POST',
					headers: { Origin: burstBase, 'X-Forwarded-For': ip },
					body: form
				});
				await res.text();
				return res.status;
			})
		);
		assert.deepEqual(
			results,
			Array.from({ length: 10 }, () => 429)
		);

		if (process.platform === 'linux') {
			const status = await readFile(`/proc/${burstServer.pid}/status`, 'utf8');
			const match = status.match(/^VmHWM:\s+(\d+)\s+kB$/m);
			assert.ok(match, 'Expected VmHWM in /proc/<pid>/status');
			const peakMiB = Number(match[1]) / 1024;
			assert.ok(
				peakMiB < 256,
				`Expected peak RSS < 256 MiB, got ${peakMiB.toFixed(1)} MiB`
			);
		}
	} finally {
		if (burstServer.exitCode === null) {
			burstServer.kill('SIGTERM');
			await once(burstServer, 'exit');
		}
	}
});
test('missing pages return the bilingual custom 404', async () => {
	const response = await fetch(`${base}/not-a-real-page/`);
	assert.equal(response.status, 404);
	assert.match(await response.text(), /missing-page/);
});
test('legal identifier is resolved only at runtime and legal pages are not generated as static files', async () => {
	const { existsSync } = await import('node:fs');
	assert.equal(existsSync('dist/client/es/legal/index.html'), false);
	assert.equal(existsSync('dist/client/eu/legal/index.html'), false);
	const response = await fetch(`${base}/es/legal/`);
	assert.equal(response.status, 503);
	assert.match(response.headers.get('cache-control'), /private.*no-store/);
	assert.ok(!(await response.text()).includes('<dt>NIF</dt>'));
	assert.equal((await fetch(`${base}/es/privacy/`)).status, 200);
});

test('the Astro runtime does not expose the retired compatibility endpoint', async () => {
	for (const method of ['GET', 'POST', 'OPTIONS']) {
		const response = await fetch(`${base}/api/contact-form/`, {
			method,
			headers: { Origin: base, 'Content-Type': 'application/json' },
			...(method === 'POST' ? { body: '{}' } : {})
		});
		assert.equal(response.status, 404);
	}
});

function makeForm() {
	const form = new FormData();
	for (const [key, value] of Object.entries({
		requestId: crypto.randomUUID(),
		lang: 'es',
		name: 'Runtime test',
		email: 'visitor@example.com',
		message: 'Prueba sin envío',
		privacyAcknowledged: 'informed',
		website: ''
	}))
		form.set(key, value);
	return form;
}
