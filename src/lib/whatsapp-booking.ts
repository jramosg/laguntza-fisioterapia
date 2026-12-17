import { home } from '../config/home.ts';

export type BookingLang = 'eu' | 'es';

export type TreatmentSummary = {
	slug: string;
	copy: Record<BookingLang, { label: string }>;
};

export type AskBarMessageInput = {
	greeting?: string;
	fallback?: string;
	treatment?: string;
	text?: string;
};

function normalizeForMatch(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.trim();
}

export function extractServiceSlug(
	serviceOrPath?: string | URL
): string | undefined {
	if (!serviceOrPath) return undefined;
	if (serviceOrPath instanceof URL) {
		return extractServiceSlug(serviceOrPath.pathname);
	}
	const trimmed = serviceOrPath.trim();
	if (!trimmed) return undefined;

	if (/^https?:\/\//i.test(trimmed)) {
		try {
			return extractServiceSlug(new URL(trimmed).pathname);
		} catch {
			return undefined;
		}
	}

	const pathOnly = trimmed.split(/[?#]/, 1)[0];
	if (!pathOnly.includes('/')) {
		return pathOnly || undefined;
	}

	const segments = pathOnly.split('/').filter(Boolean);
	if (segments.length === 3 && segments[1] === 'services') {
		return segments[2];
	}
	return undefined;
}

export function resolveTreatmentName(
	lang: BookingLang,
	serviceOrPath?: string | URL,
	extraTreatments: readonly TreatmentSummary[] = []
): string | undefined {
	const slug = extractServiceSlug(serviceOrPath);
	if (!slug) return undefined;

	const coreService = home[lang].services.find(
		service => service.slug === slug
	);
	if (coreService) return coreService.title;

	const treatment = extraTreatments.find(entry => entry.slug === slug);
	return treatment?.copy[lang]?.label;
}

export function formatBookingMessage(
	lang: BookingLang,
	treatmentName?: string
): string {
	const generic = home[lang].whatsappMessage;
	const cleanTreatment = treatmentName?.trim();
	if (!cleanTreatment) return generic;

	const base = generic.replace(/\.$/, '');
	const lowerTreatment = cleanTreatment.toLowerCase();
	if (lang === 'es') {
		return `${base} para ${lowerTreatment}.`;
	}
	return `${base}: ${lowerTreatment}.`;
}

export function hasTreatmentMention(
	text: string,
	treatmentName?: string
): boolean {
	if (!treatmentName) return false;
	const normalizedTreatment = normalizeForMatch(treatmentName);
	if (!normalizedTreatment) return false;
	return normalizeForMatch(text).includes(normalizedTreatment);
}

export function formatAskBarMessage({
	greeting = '',
	fallback = '',
	treatment,
	text = ''
}: AskBarMessageInput): string {
	const cleanText = text.trim();
	if (!cleanText) return fallback.trim();

	const cleanGreeting = greeting.trim();
	const cleanTreatment = treatment?.trim();
	const body =
		cleanTreatment && !hasTreatmentMention(cleanText, cleanTreatment)
			? `${cleanTreatment}: ${cleanText}`
			: cleanText;

	return cleanGreeting ? `${cleanGreeting} ${body}` : body;
}

export function buildWhatsAppUrl(baseUrl: string, message: string): string {
	return `${baseUrl}?text=${encodeURIComponent(message)}`;
}
