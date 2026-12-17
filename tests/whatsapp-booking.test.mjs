import assert from 'node:assert/strict';
import test from 'node:test';
import { home } from '../src/config/home.ts';
import {
	buildWhatsAppUrl,
	extractServiceSlug,
	formatAskBarMessage,
	formatBookingMessage,
	hasTreatmentMention,
	resolveTreatmentName
} from '../src/lib/whatsapp-booking.ts';

const dynamicTreatments = [
	{
		slug: 'puncion-seca-gipuzkoa',
		copy: {
			es: { label: 'Punción seca' },
			eu: { label: 'Puntzio lehorra' }
		}
	},
	{
		slug: 'fisioterapia-deportiva-gipuzkoa',
		copy: {
			es: { label: 'Fisioterapia deportiva' },
			eu: { label: 'Kirol-fisioterapia' }
		}
	}
];

test('extracts service slugs from URLs, pathnames, and bare slugs while ignoring non-service routes', () => {
	assert.equal(
		extractServiceSlug(
			new URL(
				'https://laguntzafisioterapia.com/es/services/osteopatia-gipuzkoa/'
			)
		),
		'osteopatia-gipuzkoa'
	);
	assert.equal(
		extractServiceSlug(
			'https://laguntzafisioterapia.com/eu/services/puncion-seca-gipuzkoa?utm_source=maps'
		),
		'puncion-seca-gipuzkoa'
	);
	assert.equal(
		extractServiceSlug('/es/services/terapia-manual-gipuzkoa/'),
		'terapia-manual-gipuzkoa'
	);
	assert.equal(
		extractServiceSlug('/eu/services/fisioterapia-gipuzkoa'),
		'fisioterapia-gipuzkoa'
	);
	assert.equal(
		extractServiceSlug('fisioterapia-deportiva-gipuzkoa'),
		'fisioterapia-deportiva-gipuzkoa'
	);

	for (const nonService of [
		undefined,
		'',
		'   ',
		'/',
		'/es/',
		'/eu/',
		'/es/services/',
		'/eu/services',
		'/es/about/',
		'/eu/consulta/',
		'/es/contact/',
		'/es/services/osteopatia-gipuzkoa/extra/'
	]) {
		assert.equal(extractServiceSlug(nonService), undefined);
	}
});

test('resolves localized treatment names for all six services in Basque and Spanish', () => {
	const expected = [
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

	for (const [slug, euTitle, esTitle] of expected) {
		assert.equal(
			resolveTreatmentName('eu', `/eu/services/${slug}/`, dynamicTreatments),
			euTitle
		);
		assert.equal(
			resolveTreatmentName('es', `/es/services/${slug}/`, dynamicTreatments),
			esTitle
		);
		assert.equal(resolveTreatmentName('eu', slug, dynamicTreatments), euTitle);
		assert.equal(resolveTreatmentName('es', slug, dynamicTreatments), esTitle);
	}

	assert.equal(
		resolveTreatmentName(
			'es',
			'/es/services/unknown-service/',
			dynamicTreatments
		),
		undefined
	);
	assert.equal(
		resolveTreatmentName('eu', '/eu/about/', dynamicTreatments),
		undefined
	);
});

test('formats natural bilingual booking messages and encoded WhatsApp URLs', () => {
	assert.equal(formatBookingMessage('es'), home.es.whatsappMessage);
	assert.equal(formatBookingMessage('eu'), home.eu.whatsappMessage);
	assert.equal(formatBookingMessage('es', '   '), home.es.whatsappMessage);
	assert.equal(formatBookingMessage('eu', ''), home.eu.whatsappMessage);

	const esMessage = formatBookingMessage('es', 'Punción seca');
	assert.equal(
		esMessage,
		'Hola Jokin, me gustaría pedir cita para punción seca.'
	);

	const euMessage = formatBookingMessage('eu', 'Puntzio lehorra');
	assert.equal(
		euMessage,
		'Kaixo Jokin, hitzordua hartu nahiko nuke: puntzio lehorra.'
	);

	const baseUrl = 'https://wa.me/34688734113';
	assert.equal(
		buildWhatsAppUrl(baseUrl, esMessage),
		`${baseUrl}?text=${encodeURIComponent(esMessage)}`
	);
	assert.equal(
		buildWhatsAppUrl(baseUrl, euMessage),
		`${baseUrl}?text=${encodeURIComponent(euMessage)}`
	);
});

test('formats AskBar submissions with treatment context and avoids duplicating treatment names', () => {
	const esFallback = formatBookingMessage('es', 'Punción seca');
	const euFallback = formatBookingMessage('eu', 'Puntzio lehorra');

	// Empty input on service pages uses localized treatment booking message
	assert.equal(
		formatAskBarMessage({
			greeting: home.es.askGreeting,
			fallback: esFallback,
			treatment: 'Punción seca',
			text: '   '
		}),
		esFallback
	);
	assert.equal(
		formatAskBarMessage({
			greeting: home.eu.askGreeting,
			fallback: euFallback,
			treatment: 'Puntzio lehorra',
			text: ''
		}),
		euFallback
	);

	// Non-empty typed input on service pages preserves greeting, treatment, and text
	assert.equal(
		formatAskBarMessage({
			greeting: home.es.askGreeting,
			fallback: esFallback,
			treatment: 'Punción seca',
			text: 'Tengo una sobrecarga en el gemelo'
		}),
		'Hola Jokin. Punción seca: Tengo una sobrecarga en el gemelo'
	);
	assert.equal(
		formatAskBarMessage({
			greeting: home.eu.askGreeting,
			fallback: euFallback,
			treatment: 'Puntzio lehorra',
			text: 'Bikietan gainkarga dut'
		}),
		'Kaixo Jokin. Puntzio lehorra: Bikietan gainkarga dut'
	);

	// Avoid duplicating treatment name when patient already typed it (including accent-insensitive)
	assert.equal(
		hasTreatmentMention('quiero puncion seca', 'Punción seca'),
		true
	);
	assert.equal(
		formatAskBarMessage({
			greeting: home.es.askGreeting,
			fallback: esFallback,
			treatment: 'Punción seca',
			text: 'Quería preguntar por puncion seca en el hombro'
		}),
		'Hola Jokin. Quería preguntar por puncion seca en el hombro'
	);
	assert.equal(
		formatAskBarMessage({
			greeting: home.eu.askGreeting,
			fallback: euFallback,
			treatment: 'Osteopatia',
			text: 'Osteopatia saio bat eskatu nahi dut'
		}),
		'Kaixo Jokin. Osteopatia saio bat eskatu nahi dut'
	);

	// Non-service pages preserve generic greeting without empty separators or trailing colons
	assert.equal(
		formatAskBarMessage({
			greeting: home.es.askGreeting,
			fallback: home.es.whatsappMessage,
			treatment: undefined,
			text: ''
		}),
		home.es.whatsappMessage
	);
	assert.equal(
		formatAskBarMessage({
			greeting: home.es.askGreeting,
			fallback: home.es.whatsappMessage,
			treatment: '',
			text: 'Me duele la espalda'
		}),
		'Hola Jokin. Me duele la espalda'
	);
	assert.equal(
		formatAskBarMessage({
			greeting: home.eu.askGreeting,
			fallback: home.eu.whatsappMessage,
			treatment: undefined,
			text: 'Bizkarreko mina dut'
		}),
		'Kaixo Jokin. Bizkarreko mina dut'
	);
});
