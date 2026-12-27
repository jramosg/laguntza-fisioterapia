import assert from 'node:assert/strict';
import test from 'node:test';
import { home } from '../src/config/home.ts';
import {
	CORE_LOCATION_SERVICES,
	MUNICIPALITIES,
	getMunicipalityBySlug
} from '../src/config/locations.ts';

const EXPECTED_SLUGS = ['hernani', 'andoain', 'lasarte-oria', 'donostia'];
const EMOJI_RE = /\p{Extended_Pictographic}/u;

test('defines all four core neighboring municipalities with bilingual copy', () => {
	assert.deepEqual(
		MUNICIPALITIES.map(m => m.slug),
		EXPECTED_SLUGS
	);
	for (const slug of EXPECTED_SLUGS) {
		assert.ok(getMunicipalityBySlug(slug), `Missing municipality ${slug}`);
	}
});

test('every municipality page has unique SEO metadata, honest Urnieta address, and zero emojis', () => {
	for (const lang of ['es', 'eu']) {
		const titles = new Set();
		const descriptions = new Set();
		const h1s = new Set();
		const drivingTexts = new Set();
		const transitTexts = new Set();

		for (const m of MUNICIPALITIES) {
			const c = m.copy[lang];
			assert.ok(c.seoTitle.includes(c.shortName), `${lang}/${m.slug} title`);
			assert.ok(
				c.seoTitle.includes('Urnieta'),
				`${lang}/${m.slug} title must mention Urnieta`
			);
			assert.ok(c.heroTitle.includes(c.shortName), `${lang}/${m.slug} h1`);
			assert.ok(
				c.heroTitle.includes('Urnieta'),
				`${lang}/${m.slug} h1 must mention Urnieta`
			);
			assert.ok(
				c.kicker.includes('URNIETA'),
				`${lang}/${m.slug} kicker must mention URNIETA`
			);
			assert.ok(
				c.heroIntro.includes('Zubitxo Plaza 3') &&
					c.heroIntro.includes('Urnieta'),
				`${lang}/${m.slug} intro must state honest Urnieta address`
			);
			assert.ok(c.faqs.length >= 3, `${lang}/${m.slug} should have >=3 FAQs`);
			assert.ok(
				c.faqs[0].a.includes('Zubitxo Plaza 3') &&
					c.faqs[0].a.includes('20130 Urnieta'),
				`${lang}/${m.slug} first FAQ must state exact Zubitxo Plaza 3, 20130 Urnieta address`
			);

			titles.add(c.seoTitle);
			descriptions.add(c.seoDescription);
			h1s.add(c.heroTitle);
			drivingTexts.add(c.drivingText);
			transitTexts.add(c.transitText);

			const allStrings = [
				c.seoTitle,
				c.seoDescription,
				c.kicker,
				c.heroTitle,
				c.heroIntro,
				c.drivingTitle,
				c.drivingText,
				c.parkingNote,
				c.transitTitle,
				c.transitText,
				c.scheduleNote,
				c.faqTitle,
				c.whatsappMessage,
				...c.faqs.flatMap(f => [f.q, f.a])
			];
			for (const str of allStrings) {
				assert.equal(
					EMOJI_RE.test(str),
					false,
					`Emoji found in ${lang}/${m.slug}: ${str}`
				);
				const withoutTimes = str.replace(/\b\d{1,2}:\d{2}\b/g, '');
				assert.equal(
					/:\s+\S/.test(withoutTimes),
					false,
					`Mid-sentence colon found in ${lang}/${m.slug}: ${str}`
				);
			}
		}

		assert.equal(titles.size, EXPECTED_SLUGS.length);
		assert.equal(descriptions.size, EXPECTED_SLUGS.length);
		assert.equal(h1s.size, EXPECTED_SLUGS.length);
		assert.equal(drivingTexts.size, EXPECTED_SLUGS.length);
		assert.equal(transitTexts.size, EXPECTED_SLUGS.length);
	}
});

test('homepage visitNear rows match municipality slugs in both locales', () => {
	for (const lang of ['es', 'eu']) {
		assert.deepEqual(
			home[lang].visitNear.map(row => row.slug),
			EXPECTED_SLUGS
		);
	}
});

test('core location services list links all six core treatments in both locales', () => {
	const expectedServiceSlugs = [
		'fisioterapia-gipuzkoa',
		'terapia-manual-gipuzkoa',
		'osteopatia-gipuzkoa',
		'rehabilitacion-ejercicio-terapeutico-gipuzkoa',
		'puncion-seca-gipuzkoa',
		'fisioterapia-deportiva-gipuzkoa'
	];
	for (const lang of ['es', 'eu']) {
		assert.deepEqual(
			CORE_LOCATION_SERVICES[lang].map(s => s.slug),
			expectedServiceSlugs
		);
	}
});
