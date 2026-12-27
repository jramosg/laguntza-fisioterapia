import {
	attributionToEventProps,
	getSessionAttribution,
	sanitizeLandingPath,
	type SessionAttribution
} from './attribution.ts';

export type AnalyticsLocale = 'es' | 'eu';
export type OutboundChannel = 'whatsapp' | 'phone' | 'maps';

export interface AnalyticsProperties {
	[key: string]: string | number | boolean;
}

interface UmamiTracker {
	track: {
		(eventName: string, data?: AnalyticsProperties): void;
		(mapper: (props: Record<string, unknown>) => Record<string, unknown>): void;
	};
}

type PlausibleTracker = (
	eventName: string,
	options?: { props?: AnalyticsProperties; u?: string }
) => void;

interface AnalyticsWindow {
	umami?: UmamiTracker;
	plausible?: PlausibleTracker;
}

type QueuedCall =
	| { kind: 'pageview'; path: string; locale: AnalyticsLocale; title: string }
	| { kind: 'event'; name: string; properties: AnalyticsProperties };

const MAX_QUEUE_SIZE = 20;
const queue: QueuedCall[] = [];

function getAnalyticsWindow(): AnalyticsWindow | undefined {
	return typeof window !== 'undefined'
		? (window as unknown as AnalyticsWindow)
		: undefined;
}

export function isAnalyticsEnabled(): boolean {
	if (typeof document === 'undefined') return false;
	return Boolean(document.querySelector('script[data-analytics-script]'));
}

export function getCurrentLocale(
	pathname?: string,
	documentLang?: string
): AnalyticsLocale {
	const docLang =
		documentLang ??
		(typeof document !== 'undefined' ? document.documentElement.lang : '');
	if (docLang === 'eu' || docLang === 'es') return docLang;
	const currentPath =
		pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '');
	return /^\/eu(?:\/|$)/.test(currentPath) ? 'eu' : 'es';
}

export function classifyOutboundHref(
	href: string | null | undefined
): OutboundChannel | undefined {
	if (!href) return undefined;
	const trimmed = href.trim();
	if (!trimmed) return undefined;
	if (/^tel:/i.test(trimmed)) return 'phone';
	try {
		const url = new URL(trimmed, 'https://laguntzafisioterapia.com');
		const host = url.hostname.toLowerCase();
		if (host === 'wa.me' || host === 'api.whatsapp.com') return 'whatsapp';
		if (
			host === 'maps.app.goo.gl' ||
			host === 'maps.google.com' ||
			(host === 'www.google.com' && url.pathname.startsWith('/maps'))
		) {
			return 'maps';
		}
		return undefined;
	} catch {
		return undefined;
	}
}

export function resolvePlacement(element: Element | null): string {
	if (!element) return 'page';
	const explicit = element
		.closest('[data-analytics-placement]')
		?.getAttribute('data-analytics-placement');
	if (explicit) return explicit;
	if (element.closest('[data-ask-hero]')) return 'hero_ask_bar';
	if (element.closest('[data-ask-float]')) return 'floating_ask_bar';
	if (element.closest('.mobile-menu')) return 'mobile_menu';
	if (element.closest('header, .editorial-header')) return 'header';
	if (element.closest('footer, .editorial-footer')) return 'footer';
	if (element.closest('.contact-channels')) return 'contact_channels';
	if (element.closest('.contact-info')) return 'contact_info';
	if (element.closest('.location-layout')) return 'contact_location';
	if (element.closest('.leaflet-popup, .leaflet-map')) return 'map_popup';
	if (element.closest('.next-step')) return 'next_step';
	if (element.closest('.hero, .ed-hero')) return 'hero';
	if (element.closest('.home')) return 'homepage';
	return 'page';
}

function dispatchCall(call: QueuedCall, target?: AnalyticsWindow): boolean {
	const win = target ?? getAnalyticsWindow();
	if (!win) return false;
	try {
		if (typeof win.umami?.track === 'function') {
			if (call.kind === 'pageview') {
				win.umami.track(props => ({
					...props,
					url: call.path,
					title: call.title,
					language: call.locale
				}));
			} else {
				win.umami.track(call.name, call.properties);
			}
			return true;
		}
		if (typeof win.plausible === 'function') {
			if (call.kind === 'pageview') {
				win.plausible('pageview', {
					props: { locale: call.locale, path: call.path }
				});
			} else {
				win.plausible(call.name, { props: call.properties });
			}
			return true;
		}
	} catch {
		// Never let analytics errors affect user interactions or navigation.
		return true;
	}
	return false;
}

function sendOrQueue(call: QueuedCall, target?: AnalyticsWindow) {
	if (dispatchCall(call, target)) return;
	if (!target && isAnalyticsEnabled() && queue.length < MAX_QUEUE_SIZE) {
		queue.push(call);
	}
}

export function flushQueuedAnalytics(target?: AnalyticsWindow) {
	if (!queue.length) return;
	const pending = queue.splice(0, queue.length);
	for (const call of pending) {
		if (!dispatchCall(call, target)) {
			if (queue.length < MAX_QUEUE_SIZE) queue.push(call);
		}
	}
}

export function trackPageview(options?: {
	path?: string;
	locale?: AnalyticsLocale;
	title?: string;
	target?: AnalyticsWindow;
}) {
	try {
		const path =
			sanitizeLandingPath(
				options?.path ??
					(typeof window !== 'undefined' ? window.location.pathname : '/')
			) || '/';
		const locale = options?.locale ?? getCurrentLocale(path);
		const title =
			options?.title ?? (typeof document !== 'undefined' ? document.title : '');
		sendOrQueue({ kind: 'pageview', path, locale, title }, options?.target);
	} catch {
		// Fail silently.
	}
}

export function trackEvent(
	name: string,
	properties: AnalyticsProperties,
	target?: AnalyticsWindow
) {
	try {
		sendOrQueue({ kind: 'event', name, properties }, target);
	} catch {
		// Fail silently.
	}
}

export function trackOutboundClick(options: {
	channel: OutboundChannel;
	placement: string;
	path?: string;
	locale?: AnalyticsLocale;
	attribution?: SessionAttribution;
	target?: AnalyticsWindow;
}) {
	try {
		if (!options.target && !isAnalyticsEnabled()) return;
		const path =
			sanitizeLandingPath(
				options.path ??
					(typeof window !== 'undefined' ? window.location.pathname : '/')
			) || '/';
		const locale = options.locale ?? getCurrentLocale(path);
		const attribution = options.attribution ?? getSessionAttribution();
		trackEvent(
			'outbound_click',
			{
				channel: options.channel,
				placement: options.placement,
				path,
				locale,
				...attributionToEventProps(attribution)
			},
			options.target
		);
	} catch {
		// Fail silently.
	}
}

export function trackContactFormConversion(options?: {
	path?: string;
	locale?: AnalyticsLocale;
	attribution?: SessionAttribution;
	target?: AnalyticsWindow;
}) {
	try {
		if (!options?.target && !isAnalyticsEnabled()) return;
		const path =
			sanitizeLandingPath(
				options?.path ??
					(typeof window !== 'undefined' ? window.location.pathname : '/')
			) || '/';
		const locale = options?.locale ?? getCurrentLocale(path);
		const attribution = options?.attribution ?? getSessionAttribution();
		trackEvent(
			'contact_form_submitted',
			{
				channel: 'contact_form',
				placement: 'contact_form',
				path,
				locale,
				...attributionToEventProps(attribution)
			},
			options?.target
		);
	} catch {
		// Fail silently.
	}
}

export function clearAnalyticsQueueForTests() {
	queue.length = 0;
}
