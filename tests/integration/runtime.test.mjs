import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';

const base = 'http://127.0.0.1:4399';
let server;
let logs = '';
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
		headers: { Origin: base },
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
			headers: { Origin: base },
			body: form
		});
		assert.equal(response.status, 400);
	}
	const form = makeForm();
	form.append('attachments', new File(['test'], 'bad.exe'));
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base },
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
			headers: { Origin: base },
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
		headers: { Origin: base },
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
		headers: { Origin: base },
		body: form
	});
	assert.equal(response.status, 400);
});
test('accepts valid DOCX attachments and rejects macro or comment-spoofed DOCX uploads', async () => {
	const docxMime =
		'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
	const validDocx = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' }
	]);
	const validForm = makeForm();
	validForm.append(
		'attachments',
		new File([validDocx], 'valid.docx', { type: docxMime })
	);
	const okResponse = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: base },
		body: validForm
	});
	assert.equal(okResponse.status, 200);

	const upperVbaZip = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/VBAPROJECT.BIN', data: 'inert' }
	]);
	const commentZip = buildZip(
		[{ name: 'inert.txt', data: 'not a docx' }],
		'[Content_Types].xml word/document.xml'
	);
	const renamedBinZip = buildZip([
		{ name: '[Content_Types].xml', data: '<Types/>' },
		{ name: 'word/document.xml', data: '<w:document/>' },
		{ name: 'word/customMacro.bin', data: 'inert' }
	]);

	for (const archive of [upperVbaZip, commentZip, renamedBinZip]) {
		const form = makeForm();
		form.append(
			'attachments',
			new File([archive], 'bypass.docx', { type: docxMime })
		);
		const response = await fetch(`${base}/_actions/contact/`, {
			method: 'POST',
			headers: { Origin: base },
			body: form
		});
		assert.equal(response.status, 400);
	}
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
		headers: { Origin: base },
		body: form
	});
	assert.equal(response.status, 413);
});
test('the action rejects cross-origin form submissions', async () => {
	const response = await fetch(`${base}/_actions/contact/`, {
		method: 'POST',
		headers: { Origin: 'https://other.example' },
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
			'X-Forwarded-For': '198.51.100.10',
			Origin: 'https://test.laguntzafisioterapia.com'
		},
		body: makeForm()
	});
	assert.equal(response.status, 200);
});
test('missing pages return the bilingual custom 404 without hreflang links', async () => {
	for (const missingPath of ['/not-a-real-page/', '/es/not-a-real-page/']) {
		const response = await fetch(`${base}${missingPath}`);
		assert.equal(response.status, 404);
		const html = await response.text();
		assert.match(html, /missing-page/);
		assert.match(html, /<meta name="robots" content="noindex, nofollow"/);
		assert.doesNotMatch(
			html,
			/<link[^>]+rel="alternate"[^>]+hreflang=/i,
			`Did not expect hreflang links on 404 route ${missingPath}`
		);
	}
});

test('built sitemap excludes root and noindex privacy pages and reflects config lastmod dates', async () => {
	const { execSync } = await import('node:child_process');
	const { readFileSync } = await import('node:fs');
	const sitemap = readFileSync('dist/client/sitemap-0.xml', 'utf8');

	assert.doesNotMatch(
		sitemap,
		/<loc>https:\/\/laguntzafisioterapia\.com\/<\/loc>/
	);
	assert.doesNotMatch(sitemap, /\/privacy\/<\/loc>/);
	assert.doesNotMatch(sitemap, /\/legal\/<\/loc>/);

	const homeConfigCommit = execSync(
		'git log -1 --format=%cI -- src/config/home.ts',
		{ encoding: 'utf8' }
	).trim();
	const expectedHomeMs = Date.parse(homeConfigCommit);
	assert.ok(
		Number.isFinite(expectedHomeMs),
		'Expected valid git commit timestamp for src/config/home.ts'
	);

	for (const url of [
		'https://laguntzafisioterapia.com/es/',
		'https://laguntzafisioterapia.com/eu/',
		'https://laguntzafisioterapia.com/es/services/',
		'https://laguntzafisioterapia.com/es/contact/'
	]) {
		const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const match = sitemap.match(
			new RegExp(`<url><loc>${escapedUrl}</loc><lastmod>([^<]+)</lastmod>`, 'i')
		);
		assert.ok(match, `Expected sitemap entry with lastmod for ${url}`);
		assert.ok(
			Date.parse(match[1]) >= expectedHomeMs,
			`Expected lastmod for ${url} (${match[1]}) to be at least ${homeConfigCommit}`
		);
	}
});

test('localized pages emit practitioner author, valid hreflang and Twitter card tags without unverified handles', async () => {
	for (const [path, subpath] of [
		['/es/', '/'],
		['/eu/', '/'],
		['/es/services/', '/services/'],
		['/eu/about/', '/about/']
	]) {
		const response = await fetch(`${base}${path}`);
		assert.equal(response.status, 200);
		const html = await response.text();
		assert.match(
			html,
			/<meta name="author" content="Jokin Ramos González"/,
			`Expected practitioner author meta tag on ${path}`
		);
		assert.doesNotMatch(
			html,
			/<meta name="author" content="Jon Ramos"/,
			`Did not expect hardcoded developer author on ${path}`
		);
		assert.match(
			html,
			/<meta name="robots" content="index, follow/,
			`Expected indexable robots directive on ${path}`
		);
		assert.ok(
			html.includes(
				`<link rel="alternate" hreflang="es" href="https://laguntzafisioterapia.com/es${subpath}">`
			),
			`Expected es hreflang link on ${path}`
		);
		assert.ok(
			html.includes(
				`<link rel="alternate" hreflang="eu" href="https://laguntzafisioterapia.com/eu${subpath}">`
			),
			`Expected eu hreflang link on ${path}`
		);
		assert.ok(
			html.includes(
				`<link rel="alternate" hreflang="x-default" href="https://laguntzafisioterapia.com/es${subpath}">`
			),
			`Expected x-default hreflang link on ${path}`
		);
		assert.match(
			html,
			/<meta name="twitter:card" content="summary_large_image"/
		);
		assert.match(html, /<meta name="twitter:title" content="[^"]+"/);
		assert.match(html, /<meta name="twitter:description" content="[^"]+"/);
		assert.match(html, /<meta name="twitter:image" content="https:\/\/[^"]+"/);
		assert.doesNotMatch(
			html,
			/(?<![\w.+-])@laguntzafisio\b/,
			`Did not expect unverified @laguntzafisio handle on ${path}`
		);
		assert.doesNotMatch(html, /<meta name="twitter:(creator|site)"/);
	}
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

test('rendered HTML disables prefetch on SSR legal links', async () => {
	for (const [route, expectedStatus] of [
		['/es/', 200],
		['/eu/', 200],
		['/es/privacy/', 200],
		['/eu/privacy/', 200],
		['/es/legal/', 503],
		['/eu/legal/', 503]
	]) {
		const response = await fetch(`${base}${route}`);
		assert.equal(response.status, expectedStatus);
		const html = await response.text();
		const legalAnchors = [
			...html.matchAll(/<a\b[^>]*href="\/(?:es|eu)\/legal\/?"[^>]*>/g)
		].map(match => match[0]);
		assert.ok(
			legalAnchors.length > 0,
			`Expected at least one legal link on ${route}`
		);
		for (const anchor of legalAnchors) {
			assert.match(
				anchor,
				/\bdata-astro-prefetch="false"/,
				`Missing data-astro-prefetch="false" on ${route}: ${anchor}`
			);
		}
	}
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

test('all twelve bilingual service routes include localized treatment context in hero, footer CTA, and AskBar', async () => {
	const serviceExpectations = [
		['fisioterapia-gipuzkoa', 'Fisioterapia', 'Fisioterapia'],
		['terapia-manual-gipuzkoa', 'Terapia manuala', 'Terapia manual'],
		['osteopatia-gipuzkoa', 'Osteopatia', 'Osteopatía'],
		[
			'rehabilitacion-ejercicio-terapeutico-gipuzkoa',
			'Errehabilitazioa eta ariketa',
			'Rehabilitación y ejercicio'
		],
		['puncion-seca-gipuzkoa', 'Puntzio lehorra', 'Punción seca'],
		[
			'fisioterapia-deportiva-gipuzkoa',
			'Kirol-fisioterapia',
			'Fisioterapia deportiva'
		]
	];

	for (const [slug, euLabel, esLabel] of serviceExpectations) {
		for (const [lang, label, expectedMessage] of [
			[
				'eu',
				euLabel,
				`Kaixo Jokin, hitzordua hartu nahiko nuke: ${euLabel.toLowerCase()}.`
			],
			[
				'es',
				esLabel,
				`Hola Jokin, me gustaría pedir cita para ${esLabel.toLowerCase()}.`
			]
		]) {
			const response = await fetch(`${base}/${lang}/services/${slug}/`);
			assert.equal(response.status, 200);
			const html = await response.text();
			const encoded = encodeURIComponent(expectedMessage);
			const waMatches = html.match(
				new RegExp(
					`https://wa\\.me/34688734113\\?text=${encoded.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
					'g'
				)
			);
			assert.ok(
				waMatches && waMatches.length >= 2,
				`Expected hero and footer WhatsApp booking links for /${lang}/services/${slug}/`
			);
			assert.ok(
				html.includes(`data-treatment="${label}"`),
				`Expected AskBar data-treatment="${label}" on /${lang}/services/${slug}/`
			);
			assert.ok(
				html.includes(`data-fallback="${expectedMessage}"`),
				`Expected AskBar data-fallback on /${lang}/services/${slug}/`
			);
		}
	}
});

test('non-service routes preserve the generic WhatsApp greeting without treatment context', async () => {
	for (const [path, genericMessage] of [
		['/es/', 'Hola Jokin, me gustaría pedir cita.'],
		['/eu/', 'Kaixo Jokin, hitzordua hartu nahiko nuke.'],
		['/es/services/', 'Hola Jokin, me gustaría pedir cita.'],
		['/eu/services/', 'Kaixo Jokin, hitzordua hartu nahiko nuke.'],
		['/es/about/', 'Hola Jokin, me gustaría pedir cita.'],
		['/eu/consulta/', 'Kaixo Jokin, hitzordua hartu nahiko nuke.']
	]) {
		const response = await fetch(`${base}${path}`);
		assert.equal(response.status, 200);
		const html = await response.text();
		assert.ok(
			html.includes(
				`https://wa.me/34688734113?text=${encodeURIComponent(genericMessage)}`
			),
			`Expected generic booking URL on ${path}`
		);
		assert.ok(
			!html.includes('data-treatment='),
			`Did not expect data-treatment attribute on ${path}`
		);
		assert.ok(
			html.includes(`data-fallback="${genericMessage}"`),
			`Expected generic AskBar fallback on ${path}`
		);
	}
});

test('all 22 indexed localized routes emit distinct, verified 1200x630 JPEG previews and synchronized schema imagery', async () => {
	const contentRoutes = [
		'/',
		'/about/',
		'/consulta/',
		'/contact/',
		'/services/',
		'/services/fisioterapia-gipuzkoa/',
		'/services/terapia-manual-gipuzkoa/',
		'/services/osteopatia-gipuzkoa/',
		'/services/rehabilitacion-ejercicio-terapeutico-gipuzkoa/',
		'/services/puncion-seca-gipuzkoa/',
		'/services/fisioterapia-deportiva-gipuzkoa/'
	];
	const serviceSlugs = new Set([
		'/services/fisioterapia-gipuzkoa/',
		'/services/terapia-manual-gipuzkoa/',
		'/services/osteopatia-gipuzkoa/',
		'/services/rehabilitacion-ejercicio-terapeutico-gipuzkoa/',
		'/services/puncion-seca-gipuzkoa/',
		'/services/fisioterapia-deportiva-gipuzkoa/'
	]);
	const checkedAssetUrls = new Set();

	async function assertAssetOk(absoluteUrl, { expectJpeg = false } = {}) {
		assert.ok(
			absoluteUrl.startsWith('https://laguntzafisioterapia.com/'),
			`Expected absolute production URL, got: ${absoluteUrl}`
		);
		assert.ok(
			!absoluteUrl.includes('/_image'),
			`Expected static build-time asset URL, not runtime /_image: ${absoluteUrl}`
		);
		if (checkedAssetUrls.has(absoluteUrl)) return;
		const pathname = new URL(absoluteUrl).pathname;
		const clientAssetPath = path.join('dist/client', pathname);
		assert.equal(
			existsSync(clientAssetPath),
			true,
			`Expected static file in dist/client for Nginx serving: ${clientAssetPath}`
		);
		const assetResponse = await fetch(`${base}${pathname}`);
		assert.equal(
			assetResponse.status,
			200,
			`Expected HTTP 200 for ${pathname}`
		);
		const bytes = new Uint8Array(await assetResponse.arrayBuffer());
		if (expectJpeg) {
			assert.match(
				assetResponse.headers.get('content-type') ?? '',
				/^image\/jpeg/i,
				`Expected image/jpeg for ${pathname}`
			);
			assert.ok(
				bytes.byteLength < 300 * 1024,
				`Expected social preview under 300 KB, got ${bytes.byteLength} bytes for ${pathname}`
			);
		}
		checkedAssetUrls.add(absoluteUrl);
	}

	const routeImagesByLang = { es: new Map(), eu: new Map() };

	for (const lang of ['es', 'eu']) {
		const seenServiceImages = new Set();
		for (const suffix of contentRoutes) {
			const routePath = `/${lang}${suffix}`;
			const response = await fetch(`${base}${routePath}`);
			assert.equal(response.status, 200, `Expected 200 for ${routePath}`);
			const html = await response.text();
			const ogImage = html.match(
				/<meta\s+property="og:image"\s+content="([^"]+)"/
			)?.[1];
			const ogSecure = html.match(
				/<meta\s+property="og:image:secure_url"\s+content="([^"]+)"/
			)?.[1];
			const twitterImage = html.match(
				/<meta\s+name="twitter:image"\s+content="([^"]+)"/
			)?.[1];

			assert.ok(ogImage, `Missing og:image on ${routePath}`);
			assert.equal(
				ogSecure,
				ogImage,
				`og:image:secure_url mismatch on ${routePath}`
			);
			assert.equal(
				twitterImage,
				ogImage,
				`twitter:image mismatch on ${routePath}`
			);
			assert.ok(
				!ogImage.endsWith('/og-image-teal.jpeg'),
				`Expected non-generic og:image on ${routePath}, got ${ogImage}`
			);
			await assertAssetOk(ogImage, { expectJpeg: true });
			routeImagesByLang[lang].set(suffix, ogImage);

			const schemas = extractJsonLd(html);
			const webPage = schemas.find(s => s['@type'] === 'WebPage');
			assert.ok(webPage, `Missing WebPage schema on ${routePath}`);
			assert.equal(
				webPage.primaryImageOfPage?.url,
				ogImage,
				`WebPage.primaryImageOfPage mismatch on ${routePath}`
			);

			const business = schemas.find(
				s => Array.isArray(s['@type']) && s['@type'].includes('LocalBusiness')
			);
			assert.ok(business, `Missing LocalBusiness schema on ${routePath}`);
			assert.equal(business.logo?.width, 2737);
			assert.equal(business.logo?.height, 983);
			await assertAssetOk(business.logo.url);
			assert.ok(
				Array.isArray(business.image) && business.image.length >= 3,
				`Expected >= 3 verified clinic images on ${routePath}`
			);
			for (const imgUrl of business.image) {
				assert.ok(
					!imgUrl.includes('main-logo-horizontal') &&
						!imgUrl.includes('og-image-teal'),
					`Unexpected logo/banner in LocalBusiness.image: ${imgUrl}`
				);
				await assertAssetOk(imgUrl);
			}

			const person = schemas.find(
				s =>
					s['@type'] === 'Person' &&
					s['@id'] === 'https://laguntzafisioterapia.com#jokin-ramos'
			);
			assert.ok(person, `Missing Person schema on ${routePath}`);
			assert.ok(
				typeof person.image === 'string' && person.image.includes('jokin'),
				`Expected Jokin portrait URL in Person.image, got ${person.image}`
			);
			await assertAssetOk(person.image);

			if (serviceSlugs.has(suffix)) {
				const service = schemas.find(s => s['@type'] === 'Service');
				assert.ok(service, `Missing Service schema on ${routePath}`);
				assert.equal(
					service.image,
					ogImage,
					`Service.image should match treatment photo on ${routePath}`
				);
				seenServiceImages.add(service.image);
			}
		}

		assert.equal(
			new Set(routeImagesByLang[lang].values()).size,
			contentRoutes.length,
			`Expected all ${contentRoutes.length} /${lang}/ content routes to emit distinct og:image URLs`
		);
		assert.equal(
			seenServiceImages.size,
			serviceSlugs.size,
			`Expected all ${serviceSlugs.size} /${lang}/ service routes to emit distinct Service.image URLs`
		);
	}

	for (const suffix of contentRoutes) {
		assert.equal(
			routeImagesByLang.es.get(suffix),
			routeImagesByLang.eu.get(suffix),
			`Expected matching social image across es/eu for ${suffix}`
		);
	}

	// Verify noindex legal (SSR) and privacy routes resolve valid static absolute URLs
	for (const routePath of [
		'/es/privacy/',
		'/eu/privacy/',
		'/es/legal/',
		'/eu/legal/'
	]) {
		const response = await fetch(`${base}${routePath}`);
		const html = await response.text();
		const ogImage = html.match(
			/<meta\s+property="og:image"\s+content="([^"]+)"/
		)?.[1];
		const ogSecure = html.match(
			/<meta\s+property="og:image:secure_url"\s+content="([^"]+)"/
		)?.[1];
		const twitterImage = html.match(
			/<meta\s+name="twitter:image"\s+content="([^"]+)"/
		)?.[1];
		assert.ok(ogImage, `Missing og:image on ${routePath}`);
		assert.equal(
			ogSecure,
			ogImage,
			`og:image:secure_url mismatch on ${routePath}`
		);
		assert.equal(
			twitterImage,
			ogImage,
			`twitter:image mismatch on ${routePath}`
		);
		await assertAssetOk(ogImage, { expectJpeg: true });
		const schemas = extractJsonLd(html);
		const webPage = schemas.find(s => s['@type'] === 'WebPage');
		assert.equal(
			webPage?.primaryImageOfPage?.url,
			ogImage,
			`WebPage.primaryImageOfPage mismatch on ${routePath}`
		);
		const business = schemas.find(
			s => Array.isArray(s['@type']) && s['@type'].includes('LocalBusiness')
		);
		assert.ok(business, `Missing LocalBusiness schema on ${routePath}`);
		assert.equal(business.logo?.width, 2737);
		assert.equal(business.logo?.height, 983);
		await assertAssetOk(business.logo.url);
		assert.ok(
			Array.isArray(business.image) && business.image.length >= 3,
			`Expected >= 3 verified clinic images on ${routePath}`
		);
		for (const imgUrl of business.image) {
			await assertAssetOk(imgUrl);
		}
		const person = schemas.find(s => s['@type'] === 'Person');
		assert.ok(person?.image, `Missing Person.image on ${routePath}`);
		await assertAssetOk(person.image);
	}
});

test('SSR legal routes return HTTP 200 with valid static image URLs when LEGAL_NIF is configured', async () => {
	const legalPort = '4398';
	const legalBase = `http://127.0.0.1:${legalPort}`;
	const legalEnv = {
		...process.env,
		NODE_ENV: 'production',
		HOST: '127.0.0.1',
		PORT: legalPort,
		EMAIL_ENABLED: 'false',
		LEGAL_NIF: '00000000T',
		RESEND_API_KEY: '',
		FROM_EMAIL: '',
		COMPANY_EMAIL: ''
	};
	delete legalEnv.NODE_TEST_CONTEXT;
	const legalServer = spawn(process.execPath, ['dist/server/entry.mjs'], {
		env: legalEnv,
		stdio: 'ignore'
	});
	try {
		for (let attempt = 0; attempt < 100; attempt++) {
			if (legalServer.exitCode !== null) {
				throw new Error(`Legal runtime exited with ${legalServer.exitCode}`);
			}
			try {
				const health = await fetch(`${legalBase}/health/`, {
					signal: AbortSignal.timeout(1000),
					headers: { Connection: 'close' }
				});
				if (health.status === 200) break;
			} catch {
				// retry
			}
			await delay(100);
		}
		for (const routePath of ['/es/legal/', '/eu/legal/']) {
			const response = await fetch(`${legalBase}${routePath}`);
			assert.equal(response.status, 200, `Expected HTTP 200 for ${routePath}`);
			const html = await response.text();
			assert.ok(html.includes('<dt>NIF</dt>'), `Expected NIF on ${routePath}`);
			const ogImage = html.match(
				/<meta\s+property="og:image"\s+content="([^"]+)"/
			)?.[1];
			assert.equal(
				ogImage,
				'https://laguntzafisioterapia.com/og-image-teal.jpeg'
			);
			const schemas = extractJsonLd(html);
			const business = schemas.find(
				s => Array.isArray(s['@type']) && s['@type'].includes('LocalBusiness')
			);
			const person = schemas.find(s => s['@type'] === 'Person');
			const allUrls = [
				ogImage,
				business.logo.url,
				...business.image,
				person.image
			];
			for (const absoluteUrl of allUrls) {
				assert.ok(
					absoluteUrl.startsWith('https://laguntzafisioterapia.com/'),
					`Expected absolute production URL on ${routePath}, got ${absoluteUrl}`
				);
				assert.ok(
					!absoluteUrl.includes('/_image'),
					`Unexpected runtime /_image URL on ${routePath}: ${absoluteUrl}`
				);
				const pathname = new URL(absoluteUrl).pathname;
				assert.equal(
					existsSync(path.join('dist/client', pathname)),
					true,
					`Missing dist/client asset ${pathname} referenced by ${routePath}`
				);
				const assetRes = await fetch(`${legalBase}${pathname}`);
				assert.equal(
					assetRes.status,
					200,
					`Expected HTTP 200 for ${pathname} referenced by ${routePath}`
				);
			}
		}
	} finally {
		if (legalServer.exitCode === null) {
			legalServer.kill('SIGTERM');
			await once(legalServer, 'exit');
		}
	}
});

function extractJsonLd(html) {
	const results = [];
	for (const match of html.matchAll(
		/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g
	)) {
		results.push(JSON.parse(match[1]));
	}
	return results;
}

test('Basque pages emit localized JSON-LD and Open Graph metadata while Spanish pages stay unchanged', async () => {
	const euRoutes = [
		'/eu/',
		'/eu/services/',
		'/eu/services/fisioterapia-gipuzkoa/',
		'/eu/services/puncion-seca-gipuzkoa/',
		'/eu/services/fisioterapia-deportiva-gipuzkoa/',
		'/eu/about/',
		'/eu/consulta/',
		'/eu/contact/'
	];

	for (const route of euRoutes) {
		const response = await fetch(`${base}${route}`);
		assert.equal(response.status, 200, `Expected 200 for ${route}`);
		const html = await response.text();
		const schemas = extractJsonLd(html);
		const business = schemas.find(
			node => node['@id'] === 'https://laguntzafisioterapia.com#business'
		);
		const practitioner = schemas.find(
			node => node['@id'] === 'https://laguntzafisioterapia.com#jokin-ramos'
		);
		const website = schemas.find(
			node => node['@id'] === 'https://laguntzafisioterapia.com#website'
		);

		assert.ok(business, `Expected #business JSON-LD on ${route}`);
		assert.ok(practitioner, `Expected #jokin-ramos JSON-LD on ${route}`);
		assert.ok(website, `Expected #website JSON-LD on ${route}`);

		assert.deepEqual(business.alternateName, [
			'Laguntza Fisio',
			'Laguntza Fisioterapia Zentroa'
		]);
		const gipuzkoaArea = business.areaServed.find(
			area => area.name === 'Gipuzkoa'
		);
		assert.equal(gipuzkoaArea?.containedInPlace?.name, 'Espainia');
		assert.deepEqual(
			business.availableService.map(service => service.name),
			[
				'Fisioterapia',
				'Osteopatia',
				'Terapia manuala',
				'Errehabilitazioa eta ariketa terapeutikoa',
				'Puntzio lehorra',
				'Kirol-fisioterapia',
				'Neuromodulazioa'
			]
		);
		assert.deepEqual(business.knowsAbout, [
			'Fisioterapia',
			'Osteopatia',
			'Terapia manuala',
			'Errehabilitazioa',
			'Ariketa terapeutikoa',
			'Puntzio lehorra',
			'Neuromodulazioa',
			'Kirol-fisioterapia'
		]);
		assert.deepEqual(practitioner.knowsAbout, [
			'Fisioterapia',
			'Osteopatia',
			'Puntzio lehorra',
			'Neuromodulazioa',
			'Kirol-errehabilitazioa',
			'Terapia manuala'
		]);

		assert.ok(
			html.includes(
				'<meta property="og:image:alt" content="Laguntza Fisioterapia - Fisioterapia Zentroa Urnietan, Gipuzkoan">'
			),
			`Expected Basque og:image:alt on ${route}`
		);
		assert.ok(
			html.includes(
				'<meta name="twitter:image:alt" content="Laguntza Fisioterapia - Fisioterapia Zentroa Urnietan, Gipuzkoan">'
			),
			`Expected Basque twitter:image:alt on ${route}`
		);
		assert.ok(
			html.includes(
				'<meta property="business:contact_data:country_name" content="Espainia">'
			),
			`Expected Basque country_name on ${route}`
		);
		assert.ok(
			html.includes('<meta property="og:image:type" content="image/jpeg">'),
			`Expected image/jpeg og:image:type on ${route}`
		);
		assert.ok(
			html.includes(
				`<link rel="canonical" href="https://laguntzafisioterapia.com${route}">`
			),
			`Expected unchanged canonical URL on ${route}`
		);
		assert.ok(
			html.includes(
				`<link rel="alternate" hreflang="es" href="https://laguntzafisioterapia.com${route.replace('/eu', '/es')}">`
			),
			`Expected unchanged es hreflang on ${route}`
		);
	}

	const esResponse = await fetch(`${base}/es/services/puncion-seca-gipuzkoa/`);
	assert.equal(esResponse.status, 200);
	const esHtml = await esResponse.text();
	const esSchemas = extractJsonLd(esHtml);
	const esBusiness = esSchemas.find(
		node => node['@id'] === 'https://laguntzafisioterapia.com#business'
	);
	const esPractitioner = esSchemas.find(
		node => node['@id'] === 'https://laguntzafisioterapia.com#jokin-ramos'
	);

	assert.deepEqual(esBusiness.alternateName, [
		'Laguntza Fisio',
		'Centro de Fisioterapia Laguntza'
	]);
	assert.equal(
		esBusiness.areaServed.find(area => area.name === 'Gipuzkoa')
			?.containedInPlace?.name,
		'España'
	);
	assert.deepEqual(
		esBusiness.availableService.map(service => service.name),
		[
			'Fisioterapia',
			'Osteopatía',
			'Terapia manual',
			'Rehabilitación y ejercicio terapéutico',
			'Punción seca',
			'Fisioterapia deportiva',
			'Neuromodulación'
		]
	);
	assert.deepEqual(esBusiness.knowsAbout, [
		'Fisioterapia',
		'Osteopatía',
		'Terapia manual',
		'Rehabilitación',
		'Ejercicio terapéutico',
		'Punción seca',
		'Neuromodulación',
		'Fisioterapia deportiva'
	]);
	assert.deepEqual(esPractitioner.knowsAbout, [
		'Fisioterapia',
		'Osteopatía',
		'Punción Seca',
		'Neuromodulación',
		'Rehabilitación Deportiva',
		'Terapia Manual'
	]);
	assert.ok(
		esHtml.includes(
			'<meta property="og:image:alt" content="Laguntza Fisioterapia - Centro de Fisioterapia en Urnieta, Gipuzkoa">'
		)
	);
	assert.ok(
		esHtml.includes(
			'<meta name="twitter:image:alt" content="Laguntza Fisioterapia - Centro de Fisioterapia en Urnieta, Gipuzkoa">'
		)
	);
	assert.ok(
		esHtml.includes(
			'<meta property="business:contact_data:country_name" content="España">'
		)
	);
});

test('SSR server chunks stay under 512 KiB and never bundle wildcard astro-icon includes', async () => {
	const { readdirSync, readFileSync, statSync } = await import('node:fs');
	const { join } = await import('node:path');
	const chunksDir = 'dist/server/chunks';
	const maxBytes = 512 * 1024;
	const wildcardIncludeRe =
		/["']?include["']?\s*:\s*\{[^}]*\[\s*["']\*["']\s*\]/;

	const files = readdirSync(chunksDir);
	assert.ok(
		files.length > 0,
		'Expected built server chunks in dist/server/chunks'
	);

	for (const file of files) {
		const fullPath = join(chunksDir, file);
		const size = statSync(fullPath).size;
		assert.ok(
			size <= maxBytes,
			`Server chunk ${file} is ${(size / 1024).toFixed(1)} KiB (limit: 512 KiB)`
		);
		const content = readFileSync(fullPath, 'utf8');
		assert.ok(
			!wildcardIncludeRe.test(content),
			`Server chunk ${file} contains a wildcard astro-icon include entry`
		);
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

function buildZip(entries, comment = '') {
	const localParts = [];
	const centralParts = [];
	let offset = 0;

	for (const { name, data } of entries) {
		const nameBuf = Buffer.from(name, 'utf8');
		const dataBuf = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8');

		const localHeader = Buffer.alloc(30);
		localHeader.writeUInt32LE(0x04034b50, 0);
		localHeader.writeUInt16LE(20, 4);
		localHeader.writeUInt16LE(0x0800, 6);
		localHeader.writeUInt16LE(0, 8);
		localHeader.writeUInt32LE(dataBuf.length, 18);
		localHeader.writeUInt32LE(dataBuf.length, 22);
		localHeader.writeUInt16LE(nameBuf.length, 26);
		localHeader.writeUInt16LE(0, 28);

		localParts.push(localHeader, nameBuf, dataBuf);

		const centralHeader = Buffer.alloc(46);
		centralHeader.writeUInt32LE(0x02014b50, 0);
		centralHeader.writeUInt16LE(20, 4);
		centralHeader.writeUInt16LE(20, 6);
		centralHeader.writeUInt16LE(0x0800, 8);
		centralHeader.writeUInt16LE(0, 10);
		centralHeader.writeUInt32LE(dataBuf.length, 20);
		centralHeader.writeUInt32LE(dataBuf.length, 24);
		centralHeader.writeUInt16LE(nameBuf.length, 28);
		centralHeader.writeUInt16LE(0, 30);
		centralHeader.writeUInt16LE(0, 32);
		centralHeader.writeUInt16LE(0, 34);
		centralHeader.writeUInt32LE(offset, 42);

		centralParts.push(centralHeader, nameBuf);
		offset += localHeader.length + nameBuf.length + dataBuf.length;
	}

	const centralDirectory = Buffer.concat(centralParts);
	const commentBuf = Buffer.from(comment, 'utf8');
	const eocd = Buffer.alloc(22);
	eocd.writeUInt32LE(0x06054b50, 0);
	eocd.writeUInt16LE(0, 4);
	eocd.writeUInt16LE(0, 6);
	eocd.writeUInt16LE(entries.length, 8);
	eocd.writeUInt16LE(entries.length, 10);
	eocd.writeUInt32LE(centralDirectory.length, 12);
	eocd.writeUInt32LE(offset, 16);
	eocd.writeUInt16LE(commentBuf.length, 20);

	return Buffer.concat([...localParts, centralDirectory, eocd, commentBuf]);
}
