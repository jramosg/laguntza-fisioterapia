export type SeoLang = 'es' | 'eu';

export interface AvailableService {
	name: string;
	slug?: string;
}

export interface LocalizedSeoMetadata {
	alternateName: [string, string];
	countryName: string;
	availableServices: AvailableService[];
	clinicKnowsAbout: string[];
	practitionerKnowsAbout: string[];
	ogImageAlt: string;
}

const IMAGE_MIME_TYPES: Record<string, string> = {
	'.jpg': 'image/jpeg',
	'.jpeg': 'image/jpeg',
	'.png': 'image/png',
	'.webp': 'image/webp',
	'.gif': 'image/gif',
	'.avif': 'image/avif',
	'.svg': 'image/svg+xml'
};

export function getImageMimeType(imageUrl: string): string {
	let pathname = imageUrl;
	try {
		pathname = new URL(imageUrl, 'https://laguntzafisioterapia.com').pathname;
	} catch {
		pathname = imageUrl.split(/[?#]/, 1)[0] ?? '';
	}

	const filename = pathname.slice(pathname.lastIndexOf('/') + 1).toLowerCase();
	const dotIndex = filename.lastIndexOf('.');
	if (dotIndex <= 0) {
		return 'image/jpeg';
	}

	const ext = filename.slice(dotIndex);
	return IMAGE_MIME_TYPES[ext] ?? 'image/jpeg';
}

const SEO_METADATA: Record<SeoLang, LocalizedSeoMetadata> = {
	es: {
		alternateName: ['Laguntza Fisio', 'Centro de Fisioterapia Laguntza'],
		countryName: 'España',
		availableServices: [
			{ name: 'Fisioterapia', slug: 'fisioterapia-gipuzkoa' },
			{ name: 'Osteopatía', slug: 'osteopatia-gipuzkoa' },
			{ name: 'Terapia manual', slug: 'terapia-manual-gipuzkoa' },
			{
				name: 'Rehabilitación y ejercicio terapéutico',
				slug: 'rehabilitacion-ejercicio-terapeutico-gipuzkoa'
			},
			{ name: 'Punción seca', slug: 'puncion-seca-gipuzkoa' },
			{
				name: 'Fisioterapia deportiva',
				slug: 'fisioterapia-deportiva-gipuzkoa'
			},
			{
				name: 'Ecografía musculoesquelética',
				slug: 'ecografia-musculoesqueletica-gipuzkoa'
			},
			{ name: 'Neuromodulación' }
		],
		clinicKnowsAbout: [
			'Fisioterapia',
			'Osteopatía',
			'Terapia manual',
			'Rehabilitación',
			'Ejercicio terapéutico',
			'Punción seca',
			'Neuromodulación',
			'Fisioterapia deportiva',
			'Ecografía musculoesquelética'
		],
		practitionerKnowsAbout: [
			'Fisioterapia',
			'Osteopatía',
			'Punción Seca',
			'Neuromodulación',
			'Rehabilitación Deportiva',
			'Terapia Manual',
			'Ecografía musculoesquelética'
		],
		ogImageAlt:
			'Laguntza Fisioterapia - Centro de Fisioterapia en Urnieta, Gipuzkoa'
	},
	eu: {
		alternateName: ['Laguntza Fisio', 'Laguntza Fisioterapia Zentroa'],
		countryName: 'Espainia',
		availableServices: [
			{ name: 'Fisioterapia', slug: 'fisioterapia-gipuzkoa' },
			{ name: 'Osteopatia', slug: 'osteopatia-gipuzkoa' },
			{ name: 'Terapia manuala', slug: 'terapia-manual-gipuzkoa' },
			{
				name: 'Errehabilitazioa eta ariketa terapeutikoa',
				slug: 'rehabilitacion-ejercicio-terapeutico-gipuzkoa'
			},
			{ name: 'Puntzio lehorra', slug: 'puncion-seca-gipuzkoa' },
			{ name: 'Kirol-fisioterapia', slug: 'fisioterapia-deportiva-gipuzkoa' },
			{
				name: 'Ekografia muskulueskeletikoa',
				slug: 'ecografia-musculoesqueletica-gipuzkoa'
			},
			{ name: 'Neuromodulazioa' }
		],
		clinicKnowsAbout: [
			'Fisioterapia',
			'Osteopatia',
			'Terapia manuala',
			'Errehabilitazioa',
			'Ariketa terapeutikoa',
			'Puntzio lehorra',
			'Neuromodulazioa',
			'Kirol-fisioterapia',
			'Ekografia muskulueskeletikoa'
		],
		practitionerKnowsAbout: [
			'Fisioterapia',
			'Osteopatia',
			'Puntzio lehorra',
			'Neuromodulazioa',
			'Kirol-errehabilitazioa',
			'Terapia manuala',
			'Ekografia muskulueskeletikoa'
		],
		ogImageAlt:
			'Laguntza Fisioterapia - Fisioterapia Zentroa Urnietan, Gipuzkoan'
	}
};

export function getLocalizedSeoMetadata(lang: SeoLang): LocalizedSeoMetadata {
	return SEO_METADATA[lang];
}
