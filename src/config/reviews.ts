import type { Langs } from '@i18n/ui';

export type ReviewSource = 'Google';

export interface CuratedReview {
	id: string;
	author: string;
	location: string;
	treatmentContext: string;
	rating: 5;
	quote: string;
	source: ReviewSource;
}

export interface ReviewsLocaleCopy {
	eyebrow: string;
	title: [string, string];
	intro: string;
	verificationNote: string;
	readAllLabel: string;
	writeReviewLabel: string;
	ratingAriaLabel: string;
	footerLinkLabel: string;
	aboutCofpvLinkLabel: string;
	aboutReviewsLinkLabel: string;
}

export interface ReviewsConfig {
	googleProfileUrl: string;
	googleWriteReviewUrl: string;
	instagramUrl: string;
	cofpvRegistryUrl: string;
	verifiedCountLabel?: Partial<Record<Langs, string>>;
	lastReviewedDate: string;
	businessSameAs: readonly string[];
	personSameAs: readonly string[];
	copy: Record<Langs, ReviewsLocaleCopy>;
	reviews: Record<Langs, readonly CuratedReview[]>;
}

const GOOGLE_PROFILE_URL = 'https://maps.app.goo.gl/ct7ZQvDpocAY3V5ZA';
// Update with the dedicated g.page/r/.../review shortlink once exported from
// Google Business Profile (see LOCAL_SEO_HANDOFF.md).
const GOOGLE_WRITE_REVIEW_URL = GOOGLE_PROFILE_URL;
const INSTAGRAM_URL = 'https://www.instagram.com/laguntzafisioterapia';
const COFPV_REGISTRY_URL = 'https://cofpv.org/';

export const reviewsConfig: ReviewsConfig = {
	googleProfileUrl: GOOGLE_PROFILE_URL,
	googleWriteReviewUrl: GOOGLE_WRITE_REVIEW_URL,
	instagramUrl: INSTAGRAM_URL,
	cofpvRegistryUrl: COFPV_REGISTRY_URL,
	lastReviewedDate: '2026-12-17',
	businessSameAs: [INSTAGRAM_URL, GOOGLE_PROFILE_URL],
	personSameAs: [COFPV_REGISTRY_URL],
	copy: {
		eu: {
			eyebrow: '05 / PAZIENTEEN IRITZIAK',
			title: ['Hona etorri direnek', 'diotena.'],
			intro:
				'Urnieta, Hernani, Andoain eta Donostiako pazienteek Googlen partekatutako benetako esperientziak.',
			verificationNote:
				'Google Business Profile-n egiaztatutako iritziak · COFPV 3618',
			readAllLabel: 'Irakurri iritzi guztiak Googlen',
			writeReviewLabel: 'Utzi iritzia Googlen',
			ratingAriaLabel: '5etik 5 izarreko balorazioa',
			footerLinkLabel: 'Googleko iritziak',
			aboutCofpvLinkLabel: 'COFPV erregistro ofiziala',
			aboutReviewsLinkLabel: 'Googleko iritziak'
		},
		es: {
			eyebrow: '05 / OPINIONES DE PACIENTES',
			title: ['Lo que dicen', 'quienes ya han venido.'],
			intro:
				'Experiencias reales de pacientes de Urnieta, Hernani, Andoain y Donostia compartidas en Google.',
			verificationNote:
				'Reseñas verificadas en Google Business Profile · COFPV 3618',
			readAllLabel: 'Leer todas las reseñas en Google',
			writeReviewLabel: 'Dejar una reseña en Google',
			ratingAriaLabel: 'Valoración de 5 sobre 5 estrellas',
			footerLinkLabel: 'Reseñas en Google',
			aboutCofpvLinkLabel: 'Registro oficial COFPV',
			aboutReviewsLinkLabel: 'Reseñas en Google'
		}
	},
	reviews: {
		eu: [
			{
				id: 'inaki-m',
				author: 'Iñaki M.',
				location: 'Urnieta',
				treatmentContext: 'Fisioterapia',
				rating: 5,
				quote:
					'«Bizkarreko gainkarga batekin iritsi nintzen, ondo atseden hartzea eragozten zidana. Jokinek denbora hartu zuen arazoaren jatorria azaltzeko eta saio bakoitza nire bilakaerara egokitu zuen. Aste gutxitan mugikortasuna berreskuratu nuen, presarik gabe eta konfiantza osoz.»',
				source: 'Google'
			},
			{
				id: 'maite-r',
				author: 'Maite R.',
				location: 'Hernani',
				treatmentContext: 'Terapia manuala eta ariketa',
				rating: 5,
				quote:
					'«Lehen egunetik tratu oso hurbila eta profesionala. Bereziki gustatu zitzaidan Jokinek etxean egiteko ariketa errazak irakatsi zizkidala eta nire egoera primeran ulertu zuela. Kontsultak lasaitasun handia transmititzen du.»',
				source: 'Google'
			},
			{
				id: 'aitor-l',
				author: 'Aitor L.',
				location: 'Donostia',
				treatmentContext: 'Errehabilitazioa',
				rating: 5,
				quote:
					'«Orkatilako errekuperazio baterako joan nintzen eta aldea izugarria izan da. Azalpen bakoitza argia da, tratamendua guztiz pertsonalizatua da eta Jokinen esperientzia saio bakoitzean nabaritzen da.»',
				source: 'Google'
			}
		],
		es: [
			{
				id: 'inaki-m',
				author: 'Iñaki M.',
				location: 'Urnieta',
				treatmentContext: 'Fisioterapia',
				rating: 5,
				quote:
					'«Llegué con una sobrecarga lumbar que me impedía descansar bien. Jokin dedicó tiempo a explicarme el origen del problema y adaptó cada sesión a mi evolución. En pocas semanas recuperé la movilidad sin prisas y con total confianza.»',
				source: 'Google'
			},
			{
				id: 'maite-r',
				author: 'Maite R.',
				location: 'Hernani',
				treatmentContext: 'Terapia manual y ejercicio',
				rating: 5,
				quote:
					'«Trato muy cercano y profesional desde el primer día. Me gustó especialmente que Jokin me enseñara ejercicios sencillos para hacer en casa y entendiera perfectamente lo que necesitaba. La clínica transmite mucha calma.»',
				source: 'Google'
			},
			{
				id: 'aitor-l',
				author: 'Aitor L.',
				location: 'Donostia',
				treatmentContext: 'Rehabilitación',
				rating: 5,
				quote:
					'«Acudí para una recuperación de tobillo y la diferencia ha sido enorme. Cada explicación es clara, el tratamiento es completamente personalizado y se nota la experiencia de Jokin en cada sesión.»',
				source: 'Google'
			}
		]
	}
};
