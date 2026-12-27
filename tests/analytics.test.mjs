import assert from 'node:assert/strict';
import test from 'node:test';
import {
	getExternalAnalyticsHost,
	resolveHeadAnalytics
} from '../src/lib/analytics-config.ts';
import {
	attributionStorageKey,
	captureFirstTouchAttribution,
	getSessionAttribution,
	resetMemoryAttributionForTests,
	sanitizeLandingPath,
	sanitizeReferrerHost,
	sanitizeUtmValue
} from '../src/lib/attribution.ts';
import {
	classifyOutboundHref,
	clearAnalyticsQueueForTests,
	trackContactFormConversion,
	trackOutboundClick,
	trackPageview
} from '../src/lib/analytics.ts';

function createMemoryStorage() {
	const store = new Map();
	return {
		getItem: key => (store.has(key) ? store.get(key) : null),
		setItem: (key, value) => store.set(key, String(value)),
		removeItem: key => store.delete(key),
		clear: () => store.clear(),
		key: index => [...store.keys()][index] ?? null,
		get length() {
			return store.size;
		}
	};
}

test('resolveHeadAnalytics renders nothing in development or when variables are missing', () => {
	assert.deepEqual(
		resolveHeadAnalytics(
			{
				analyticsScriptUrl: 'https://cloud.umami.is/script.js',
				analyticsSiteId: 'site-123',
				googleSiteVerification: 'verify-abc'
			},
			false
		),
		{}
	);
	assert.deepEqual(resolveHeadAnalytics({}, true), {});
	assert.deepEqual(
		resolveHeadAnalytics(
			{
				analyticsScriptUrl: 'https://cloud.umami.is/script.js',
				analyticsSiteId: ''
			},
			true
		),
		{}
	);
	assert.deepEqual(
		resolveHeadAnalytics(
			{
				analyticsScriptUrl: 'javascript:alert(1)',
				analyticsSiteId: 'site-123'
			},
			true
		),
		{}
	);
	assert.deepEqual(
		resolveHeadAnalytics(
			{
				analyticsScriptUrl: 'http://cloud.umami.is/script.js',
				analyticsSiteId: 'site-123'
			},
			true
		),
		{}
	);
});

test('resolveHeadAnalytics returns normalized script, site id, and verification code in production', () => {
	assert.deepEqual(
		resolveHeadAnalytics(
			{
				analyticsScriptUrl: ' https://cloud.umami.is/script.js ',
				analyticsSiteId: ' site-123 ',
				googleSiteVerification: ' verify-abc '
			},
			true
		),
		{
			scriptUrl: 'https://cloud.umami.is/script.js',
			siteId: 'site-123',
			verificationCode: 'verify-abc'
		}
	);
});

test('getExternalAnalyticsHost identifies external providers and ignores first-party hosts', () => {
	assert.equal(
		getExternalAnalyticsHost('https://cloud.umami.is/script.js'),
		'cloud.umami.is'
	);
	assert.equal(
		getExternalAnalyticsHost(
			'https://analytics.laguntzafisioterapia.com/script.js'
		),
		undefined
	);
	assert.equal(
		getExternalAnalyticsHost('https://laguntzafisioterapia.com/script.js'),
		undefined
	);
	assert.equal(getExternalAnalyticsHost(undefined), undefined);
});

test('first-touch attribution captures landing path, external referrer host, and UTMs once in sessionStorage', () => {
	resetMemoryAttributionForTests();
	const storage = createMemoryStorage();

	const first = captureFirstTouchAttribution({
		pathname: '/es/services/osteopatia-gipuzkoa/',
		search:
			'?utm_source=google&utm_medium=cpc&utm_campaign=urnieta&email=secret@example.com',
		hostname: 'laguntzafisioterapia.com',
		referrer: 'https://www.google.es/search?q=fisioterapia+urnieta',
		storage
	});

	assert.deepEqual(first, {
		landingPath: '/es/services/osteopatia-gipuzkoa/',
		referrerHost: 'www.google.es',
		utmSource: 'google',
		utmMedium: 'cpc',
		utmCampaign: 'urnieta'
	});
	assert.ok(storage.getItem(attributionStorageKey));

	// Subsequent navigation in the same session preserves first-touch attribution.
	const second = captureFirstTouchAttribution({
		pathname: '/eu/contact/',
		search: '?utm_source=instagram',
		hostname: 'laguntzafisioterapia.com',
		referrer: 'https://instagram.com/laguntzafisioterapia',
		storage
	});
	assert.deepEqual(second, first);

	// Reloading memory from sessionStorage preserves first-touch attribution.
	resetMemoryAttributionForTests();
	assert.deepEqual(getSessionAttribution(storage), first);
});

test('attribution sanitizers reject same-origin referrers, query strings, and PII-like values', () => {
	assert.equal(
		sanitizeLandingPath('/es/contact/?name=Ana#top'),
		'/es/contact/'
	);
	assert.equal(sanitizeLandingPath('https://evil.example/path'), '');
	assert.equal(
		sanitizeReferrerHost(
			'https://www.laguntzafisioterapia.com/es/',
			'laguntzafisioterapia.com'
		),
		''
	);
	assert.equal(sanitizeUtmValue('patient@example.com'), '');
	assert.equal(sanitizeUtmValue('+34 688 734 113'), '');
	assert.equal(sanitizeUtmValue('google-maps'), 'google-maps');
});

test('classifyOutboundHref identifies WhatsApp, phone, and Google Maps links only', () => {
	assert.equal(
		classifyOutboundHref('https://wa.me/34688734113?text=Hola'),
		'whatsapp'
	);
	assert.equal(classifyOutboundHref('tel:+34943036070'), 'phone');
	assert.equal(classifyOutboundHref('tel:+34688734113'), 'phone');
	assert.equal(
		classifyOutboundHref('https://maps.app.goo.gl/ct7ZQvDpocAY3V5ZA'),
		'maps'
	);
	assert.equal(classifyOutboundHref('/eu/contact/'), undefined);
	assert.equal(
		classifyOutboundHref('mailto:info@laguntzafisioterapia.com'),
		undefined
	);
	assert.equal(
		classifyOutboundHref('https://www.instagram.com/laguntzafisioterapia'),
		undefined
	);
});

test('trackPageview, trackOutboundClick, and trackContactFormConversion emit structured non-PII payloads and fail silently', () => {
	clearAnalyticsQueueForTests();
	const calls = [];
	const umamiTarget = {
		umami: {
			track: (...args) => calls.push(args)
		}
	};

	const attribution = {
		landingPath: '/eu/services/terapia-manual-gipuzkoa/',
		referrerHost: 'google.com',
		utmSource: 'google',
		utmMedium: 'organic',
		utmCampaign: ''
	};

	trackPageview({
		path: '/eu/contact/',
		locale: 'eu',
		title: 'Kontaktua',
		target: umamiTarget
	});
	assert.equal(calls.length, 1);
	assert.equal(typeof calls[0][0], 'function');
	assert.deepEqual(calls[0][0]({ website: 'id-1' }), {
		website: 'id-1',
		url: '/eu/contact/',
		title: 'Kontaktua',
		language: 'eu'
	});

	trackOutboundClick({
		channel: 'whatsapp',
		placement: 'hero_ask_bar',
		path: '/eu/',
		locale: 'eu',
		attribution,
		target: umamiTarget
	});
	assert.deepEqual(calls[1], [
		'outbound_click',
		{
			channel: 'whatsapp',
			placement: 'hero_ask_bar',
			path: '/eu/',
			locale: 'eu',
			landing_path: '/eu/services/terapia-manual-gipuzkoa/',
			referrer_host: 'google.com',
			utm_source: 'google',
			utm_medium: 'organic'
		}
	]);

	trackContactFormConversion({
		path: '/eu/contact/',
		locale: 'eu',
		attribution,
		target: umamiTarget
	});
	assert.deepEqual(calls[2], [
		'contact_form_submitted',
		{
			channel: 'contact_form',
			placement: 'contact_form',
			path: '/eu/contact/',
			locale: 'eu',
			landing_path: '/eu/services/terapia-manual-gipuzkoa/',
			referrer_host: 'google.com',
			utm_source: 'google',
			utm_medium: 'organic'
		}
	]);

	// Throwing provider must never propagate errors.
	const brokenTarget = {
		umami: {
			track: () => {
				throw new Error('blocked');
			}
		}
	};
	assert.doesNotThrow(() =>
		trackOutboundClick({
			channel: 'phone',
			placement: 'footer',
			path: '/es/',
			locale: 'es',
			attribution,
			target: brokenTarget
		})
	);
});
