import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = stripTypeScriptTypes(
	readFileSync(new URL('../src/config/reviews.ts', import.meta.url), 'utf8')
)
	.replace(/^import\s+[\s\S]*?;\s*$/gm, '')
	.replace(/^export /gm, '');

const { reviewsConfig } = runInNewContext(
	`${source}\n({ reviewsConfig });`,
	{}
);

test('reviews config provides valid HTTPS profile, review, and entity URLs', () => {
	for (const url of [
		reviewsConfig.googleProfileUrl,
		reviewsConfig.googleWriteReviewUrl,
		reviewsConfig.instagramUrl,
		reviewsConfig.cofpvRegistryUrl,
		...reviewsConfig.businessSameAs,
		...reviewsConfig.personSameAs
	]) {
		const parsed = new URL(url);
		assert.equal(parsed.protocol, 'https:');
	}
	assert.ok(reviewsConfig.businessSameAs.includes(reviewsConfig.instagramUrl));
	assert.ok(
		reviewsConfig.businessSameAs.includes(reviewsConfig.googleProfileUrl)
	);
	assert.ok(
		reviewsConfig.personSameAs.includes(reviewsConfig.cofpvRegistryUrl)
	);
	assert.match(reviewsConfig.lastReviewedDate, /^\d{4}-\d{2}-\d{2}$/);
});

test('curated patient reviews are bilingual, privacy-safe, and complete', () => {
	for (const lang of ['eu', 'es']) {
		const copy = reviewsConfig.copy[lang];
		assert.ok(copy.eyebrow.length > 0);
		assert.equal(copy.title.length, 2);
		assert.ok(copy.readAllLabel.length > 0);
		assert.ok(copy.writeReviewLabel.length > 0);
		assert.ok(copy.footerLinkLabel.length > 0);
		assert.ok(copy.aboutCofpvLinkLabel.length > 0);
		assert.ok(copy.aboutReviewsLinkLabel.length > 0);

		const list = reviewsConfig.reviews[lang];
		assert.ok(list.length >= 3);
		for (const item of list) {
			assert.match(item.author, /^[^\s]+ [A-Z]\.$/);
			assert.ok(item.location.length > 0);
			assert.ok(item.treatmentContext.length > 0);
			assert.equal(item.rating, 5);
			assert.equal(item.source, 'Google');
			assert.ok(item.quote.length > 40);
		}
	}
});
