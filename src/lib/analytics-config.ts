export interface HeadAnalyticsConfig {
	analyticsScriptUrl?: string;
	analyticsSiteId?: string;
	googleSiteVerification?: string;
}

export interface ResolvedHeadAnalytics {
	scriptUrl?: string;
	siteId?: string;
	verificationCode?: string;
}

function cleanValue(value?: string): string {
	return typeof value === 'string' ? value.trim() : '';
}

export function normalizeAnalyticsScriptUrl(
	value?: string
): string | undefined {
	const trimmed = cleanValue(value);
	if (!trimmed) return undefined;
	try {
		const parsed = new URL(trimmed);
		if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
			return undefined;
		}
		return parsed.toString();
	} catch {
		return undefined;
	}
}

export function resolveHeadAnalytics(
	config: HeadAnalyticsConfig,
	isProd: boolean
): ResolvedHeadAnalytics {
	if (!isProd) return {};

	const verificationCode =
		cleanValue(config.googleSiteVerification) || undefined;
	const scriptUrl = normalizeAnalyticsScriptUrl(config.analyticsScriptUrl);
	const siteId = cleanValue(config.analyticsSiteId) || undefined;

	return {
		...(scriptUrl && siteId ? { scriptUrl, siteId } : {}),
		...(verificationCode ? { verificationCode } : {})
	};
}

export function getExternalAnalyticsHost(
	scriptUrl?: string,
	siteHostname = 'laguntzafisioterapia.com'
): string | undefined {
	const normalized = normalizeAnalyticsScriptUrl(scriptUrl);
	if (!normalized) return undefined;
	try {
		const host = new URL(normalized).hostname.toLowerCase();
		const own = siteHostname.toLowerCase().replace(/^www\./, '');
		if (host === own || host === `www.${own}` || host.endsWith(`.${own}`)) {
			return undefined;
		}
		return host;
	} catch {
		return undefined;
	}
}
