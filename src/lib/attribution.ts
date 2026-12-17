export const attributionStorageKey = 'laguntza-attribution';

export interface SessionAttribution {
	landingPath: string;
	referrerHost: string;
	utmSource: string;
	utmMedium: string;
	utmCampaign: string;
}

export const emptyAttribution: SessionAttribution = {
	landingPath: '',
	referrerHost: '',
	utmSource: '',
	utmMedium: '',
	utmCampaign: ''
};

let memoryAttribution: SessionAttribution | undefined;

function stripControlChars(value: string): string {
	return value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
}

export function sanitizeLandingPath(value: unknown): string {
	if (typeof value !== 'string') return '';
	const cleaned = stripControlChars(value).split(/[?#]/, 1)[0];
	if (!cleaned.startsWith('/') || cleaned.startsWith('//')) return '';
	return cleaned.slice(0, 160);
}

export function sanitizeReferrerHost(
	value: unknown,
	currentHost?: string
): string {
	if (typeof value !== 'string') return '';
	const cleaned = stripControlChars(value);
	if (!cleaned) return '';

	let hostname = cleaned;
	if (cleaned.includes('://')) {
		try {
			hostname = new URL(cleaned).hostname;
		} catch {
			return '';
		}
	}

	hostname = hostname.toLowerCase().replace(/\.$/, '');
	if (
		!hostname ||
		hostname.length > 120 ||
		!/^[a-z0-9.-]+$/.test(hostname) ||
		!hostname.includes('.')
	) {
		return '';
	}

	const normalizedCurrent = currentHost
		? currentHost.toLowerCase().replace(/^www\./, '')
		: '';
	const normalizedHost = hostname.replace(/^www\./, '');
	if (normalizedCurrent && normalizedHost === normalizedCurrent) {
		return '';
	}

	return hostname;
}

export function sanitizeUtmValue(value: unknown): string {
	if (typeof value !== 'string') return '';
	const cleaned = stripControlChars(value).slice(0, 80);
	if (!cleaned) return '';
	// Reject values that look like email addresses or phone numbers to avoid PII.
	if (cleaned.includes('@') || /\d{7,}/.test(cleaned.replace(/[\s()-]/g, ''))) {
		return '';
	}
	return cleaned;
}

export function normalizeAttribution(
	input: Partial<SessionAttribution> | null | undefined,
	currentHost?: string
): SessionAttribution {
	return {
		landingPath: sanitizeLandingPath(input?.landingPath),
		referrerHost: sanitizeReferrerHost(input?.referrerHost, currentHost),
		utmSource: sanitizeUtmValue(input?.utmSource),
		utmMedium: sanitizeUtmValue(input?.utmMedium),
		utmCampaign: sanitizeUtmValue(input?.utmCampaign)
	};
}

export function hasAttribution(attribution: SessionAttribution): boolean {
	return Boolean(
		attribution.landingPath ||
		attribution.referrerHost ||
		attribution.utmSource ||
		attribution.utmMedium ||
		attribution.utmCampaign
	);
}

function readStoredAttribution(
	storage?: Storage | null
): SessionAttribution | undefined {
	if (!storage) return undefined;
	try {
		const raw = storage.getItem(attributionStorageKey);
		if (!raw) return undefined;
		const parsed = JSON.parse(raw) as Partial<SessionAttribution>;
		const normalized = normalizeAttribution(parsed);
		return hasAttribution(normalized) ? normalized : undefined;
	} catch {
		return undefined;
	}
}

function writeStoredAttribution(
	attribution: SessionAttribution,
	storage?: Storage | null
) {
	if (!storage) return;
	try {
		storage.setItem(attributionStorageKey, JSON.stringify(attribution));
	} catch {
		// Fallback to in-memory attribution when sessionStorage is unavailable.
	}
}

export interface AttributionCaptureContext {
	pathname: string;
	search: string;
	hostname?: string;
	referrer?: string;
	storage?: Storage | null;
}

export function captureFirstTouchAttribution(
	context?: AttributionCaptureContext
): SessionAttribution {
	const storage =
		context?.storage !== undefined
			? context.storage
			: typeof window !== 'undefined'
				? window.sessionStorage
				: null;

	const existing = memoryAttribution ?? readStoredAttribution(storage);
	if (existing) {
		memoryAttribution = existing;
		return existing;
	}

	const pathname =
		context?.pathname ??
		(typeof window !== 'undefined' ? window.location.pathname : '');
	const search =
		context?.search ??
		(typeof window !== 'undefined' ? window.location.search : '');
	const hostname =
		context?.hostname ??
		(typeof window !== 'undefined' ? window.location.hostname : undefined);
	const referrer =
		context?.referrer ??
		(typeof document !== 'undefined' ? document.referrer : '');

	const params = new URLSearchParams(search);
	const captured = normalizeAttribution(
		{
			landingPath: pathname,
			referrerHost: referrer,
			utmSource: params.get('utm_source') ?? '',
			utmMedium: params.get('utm_medium') ?? '',
			utmCampaign: params.get('utm_campaign') ?? ''
		},
		hostname
	);

	if (hasAttribution(captured)) {
		memoryAttribution = captured;
		writeStoredAttribution(captured, storage);
	}

	return captured;
}

export function getSessionAttribution(
	storage?: Storage | null
): SessionAttribution {
	if (memoryAttribution) return memoryAttribution;
	const targetStorage =
		storage !== undefined
			? storage
			: typeof window !== 'undefined'
				? window.sessionStorage
				: null;
	const stored = readStoredAttribution(targetStorage);
	if (stored) {
		memoryAttribution = stored;
		return stored;
	}
	return captureFirstTouchAttribution({
		pathname: typeof window !== 'undefined' ? window.location.pathname : '',
		search: typeof window !== 'undefined' ? window.location.search : '',
		hostname:
			typeof window !== 'undefined' ? window.location.hostname : undefined,
		referrer: typeof document !== 'undefined' ? document.referrer : '',
		storage: targetStorage
	});
}

export function attributionToEventProps(
	attribution: SessionAttribution
): Record<string, string> {
	const props: Record<string, string> = {};
	if (attribution.landingPath) props.landing_path = attribution.landingPath;
	if (attribution.referrerHost) props.referrer_host = attribution.referrerHost;
	if (attribution.utmSource) props.utm_source = attribution.utmSource;
	if (attribution.utmMedium) props.utm_medium = attribution.utmMedium;
	if (attribution.utmCampaign) props.utm_campaign = attribution.utmCampaign;
	return props;
}

export function resetMemoryAttributionForTests() {
	memoryAttribution = undefined;
}
