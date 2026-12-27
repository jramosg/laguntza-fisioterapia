import assert from 'node:assert/strict';
import test from 'node:test';
import {
	getImageMimeType,
	getLocalizedSeoMetadata
} from '../src/lib/seo-metadata.ts';

test('getImageMimeType resolves MIME types from image URL extensions', () => {
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/og-image-teal.jpeg'),
		'image/jpeg'
	);
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/photo.jpg'),
		'image/jpeg'
	);
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/main-logo.png'),
		'image/png'
	);
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/assets/hero.webp'),
		'image/webp'
	);
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/assets/hero.avif'),
		'image/avif'
	);
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/assets/anim.gif'),
		'image/gif'
	);
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/favicon.svg'),
		'image/svg+xml'
	);
});

test('getImageMimeType handles uppercase extensions, query strings, hashes, and fallbacks', () => {
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/IMAGE.PNG?v=2#hero'),
		'image/png'
	);
	assert.equal(getImageMimeType('/images/treatment.WEBP?w=1200'), 'image/webp');
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/v1.0/image-without-ext'),
		'image/jpeg'
	);
	assert.equal(
		getImageMimeType('https://laguntzafisioterapia.com/image.unknown'),
		'image/jpeg'
	);
});

test('getLocalizedSeoMetadata returns Basque clinic, service, practitioner, and social metadata', () => {
	const eu = getLocalizedSeoMetadata('eu');
	assert.deepEqual(eu.alternateName, [
		'Laguntza Fisio',
		'Laguntza Fisioterapia Zentroa'
	]);
	assert.equal(eu.countryName, 'Espainia');
	assert.deepEqual(
		eu.availableServices.map(service => service.name),
		[
			'Fisioterapia',
			'Osteopatia',
			'Terapia manuala',
			'Errehabilitazioa eta ariketa terapeutikoa',
			'Puntzio lehorra',
			'Kirol-fisioterapia',
			'Ekografia muskulueskeletikoa',
			'Neuromodulazioa'
		]
	);
	assert.deepEqual(eu.clinicKnowsAbout, [
		'Fisioterapia',
		'Osteopatia',
		'Terapia manuala',
		'Errehabilitazioa',
		'Ariketa terapeutikoa',
		'Puntzio lehorra',
		'Neuromodulazioa',
		'Kirol-fisioterapia',
		'Ekografia muskulueskeletikoa'
	]);
	assert.deepEqual(eu.practitionerKnowsAbout, [
		'Fisioterapia',
		'Osteopatia',
		'Puntzio lehorra',
		'Neuromodulazioa',
		'Kirol-errehabilitazioa',
		'Terapia manuala',
		'Ekografia muskulueskeletikoa'
	]);
	assert.equal(
		eu.ogImageAlt,
		'Laguntza Fisioterapia - Fisioterapia Zentroa Urnietan, Gipuzkoan'
	);
});

test('getLocalizedSeoMetadata preserves Spanish clinic, service, practitioner, and social metadata', () => {
	const es = getLocalizedSeoMetadata('es');
	assert.deepEqual(es.alternateName, [
		'Laguntza Fisio',
		'Centro de Fisioterapia Laguntza'
	]);
	assert.equal(es.countryName, 'España');
	assert.deepEqual(
		es.availableServices.map(service => service.name),
		[
			'Fisioterapia',
			'Osteopatía',
			'Terapia manual',
			'Rehabilitación y ejercicio terapéutico',
			'Punción seca',
			'Fisioterapia deportiva',
			'Ecografía musculoesquelética',
			'Neuromodulación'
		]
	);
	assert.deepEqual(es.clinicKnowsAbout, [
		'Fisioterapia',
		'Osteopatía',
		'Terapia manual',
		'Rehabilitación',
		'Ejercicio terapéutico',
		'Punción seca',
		'Neuromodulación',
		'Fisioterapia deportiva',
		'Ecografía musculoesquelética'
	]);
	assert.deepEqual(es.practitionerKnowsAbout, [
		'Fisioterapia',
		'Osteopatía',
		'Punción Seca',
		'Neuromodulación',
		'Rehabilitación Deportiva',
		'Terapia Manual',
		'Ecografía musculoesquelética'
	]);
	assert.equal(
		es.ogImageAlt,
		'Laguntza Fisioterapia - Centro de Fisioterapia en Urnieta, Gipuzkoa'
	);
});
