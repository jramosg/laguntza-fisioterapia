import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const slugs = [
	'fisioterapia-gipuzkoa',
	'terapia-manual-gipuzkoa',
	'osteopatia-gipuzkoa',
	'rehabilitacion-ejercicio-terapeutico-gipuzkoa',
	'puncion-seca-gipuzkoa',
	'fisioterapia-deportiva-gipuzkoa',
	'neuromodulacion-gipuzkoa'
];

test('all 14 service-locale pages render full clinical depth, JSON-LD schemas, and 6 sibling links', () => {
	for (const lang of ['es', 'eu']) {
		for (const slug of slugs) {
			const file = `dist/client/${lang}/services/${slug}/index.html`;
			assert.ok(fs.existsSync(file), `Missing built page: ${file}`);
			const html = fs.readFileSync(file, 'utf8');

			const jsonLdMatches = [
				...html.matchAll(
					/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
				)
			];
			const schemas = jsonLdMatches.map(match => JSON.parse(match[1]));

			const serviceSchema = schemas.find(
				schema => schema['@type'] === 'Service'
			);
			const faqSchema = schemas.find(schema => schema['@type'] === 'FAQPage');
			const clinicSchema = schemas.find(
				schema =>
					Array.isArray(schema['@type']) &&
					schema['@type'].includes('Physiotherapy')
			);

			assert.ok(serviceSchema, `Missing Service JSON-LD in ${file}`);
			assert.ok(
				faqSchema && faqSchema.mainEntity.length >= 4,
				`Missing or incomplete FAQPage JSON-LD in ${file}`
			);
			assert.ok(
				clinicSchema,
				`Missing Physiotherapy clinic JSON-LD in ${file}`
			);
			assert.equal(
				clinicSchema.availableService.length,
				7,
				`Expected 7 availableService entries in ${file}`
			);
			for (const service of clinicSchema.availableService) {
				assert.match(
					service.url,
					new RegExp(
						`^https://laguntzafisioterapia\\.com/${lang}/services/.+/$`
					),
					`Missing valid service url for ${service.name} in ${file}`
				);
			}

			const introMatch = html.match(
				/<div class="service-intro__text"[\s\S]*?<\/div>/
			);
			assert.ok(introMatch, `Missing ServiceIntro text in ${file}`);
			const introParagraphs = introMatch[0].match(/<p[\s>]/g) || [];
			assert.equal(
				introParagraphs.length,
				2,
				`Expected 2 intro paragraphs (including detailText) in ${file}`
			);

			const stepperMatch = html.match(
				/<section class="service-stepper[\s\S]*?<\/section>/
			);
			assert.ok(stepperMatch, `Missing ServiceStepper in ${file}`);
			const steps = stepperMatch[0].match(/class="step"/g) || [];
			assert.equal(
				steps.length,
				4,
				`Expected 4 steps in ServiceStepper in ${file}`
			);

			assert.ok(
				html.includes('service-text ed-reveal'),
				`Missing ServiceTextSection in ${file}`
			);
			assert.ok(
				html.includes(`${slug}-faq-title`),
				`Missing visible FAQ section in ${file}`
			);

			const relatedTitle =
				lang === 'eu'
					? 'Beste fisioterapia zerbitzu batzuk'
					: 'Otros servicios de fisioterapia';
			const relatedStart = html.indexOf(relatedTitle);
			assert.ok(relatedStart !== -1, `Missing RelatedServices in ${file}`);
			const relatedSection = html.slice(
				relatedStart,
				html.indexOf('</section>', relatedStart)
			);
			const relatedLinks = [
				...relatedSection.matchAll(
					/href="(\/(?:es|eu)\/services\/([^/"]+)\/)"/g
				)
			];
			assert.equal(
				relatedLinks.length,
				6,
				`Expected 6 RelatedServices sibling links in ${file}`
			);
			for (const [, , targetSlug] of relatedLinks) {
				assert.notEqual(
					targetSlug,
					slug,
					`RelatedServices must not link to current page in ${file}`
				);
			}

			assert.ok(
				!/service\.(physio|osteopathy|manual-therapy|rehab|common)\./.test(
					html
				),
				`Raw i18n key leak detected in ${file}`
			);
		}
	}
});

test('SpecializedTechniques links to neuromodulacion-gipuzkoa in both locales', () => {
	for (const [lang, label] of [
		['es', 'Neuromodulación'],
		['eu', 'Neuromodulazioa']
	]) {
		const file = `dist/client/${lang}/services/index.html`;
		const html = fs.readFileSync(file, 'utf8');
		const linkPattern = new RegExp(
			`<a[^>]+href="/${lang}/services/neuromodulacion-gipuzkoa/"[^>]*>\\s*${label}`
		);
		assert.match(
			html,
			linkPattern,
			`Expected clickable ${label} link in ${file}`
		);
	}
});

test('fisioterapia-gipuzkoa links card 4 to puncion-seca-gipuzkoa instead of looping to /services/', () => {
	for (const [lang, cardTitle] of [
		['es', 'Punción Seca'],
		['eu', 'Puntzio Lehorra']
	]) {
		const file = `dist/client/${lang}/services/fisioterapia-gipuzkoa/index.html`;
		const html = fs.readFileSync(file, 'utf8');
		const cardPattern = new RegExp(
			`<a[^>]+href="/${lang}/services/puncion-seca-gipuzkoa/"[^>]*>[\\s\\S]*?${cardTitle}`
		);
		assert.match(
			html,
			cardPattern,
			`Expected ${cardTitle} card on ${file} to link to /${lang}/services/puncion-seca-gipuzkoa/`
		);
		const loopPattern = new RegExp(
			`<a[^>]+href="/${lang}/services/"[^>]*>[\\s\\S]{0,400}?${cardTitle}`
		);
		assert.doesNotMatch(
			html,
			loopPattern,
			`Did not expect ${cardTitle} card on ${file} to link back to /${lang}/services/`
		);
	}
});

test('src/i18n/ui.ts has no orphaned service page keys', () => {
	const uiTs = fs.readFileSync('src/i18n/ui.ts', 'utf8');
	assert.ok(
		!/service\.(physio|osteopathy|manual-therapy|rehab|common)\./.test(uiTs),
		'Orphaned service keys remain in src/i18n/ui.ts'
	);
});
