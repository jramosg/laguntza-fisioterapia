import { captureFirstTouchAttribution } from './attribution.ts';
import {
	classifyOutboundHref,
	flushQueuedAnalytics,
	isAnalyticsEnabled,
	resolvePlacement,
	trackOutboundClick,
	trackPageview
} from './analytics.ts';

let initialized = false;

function bindScriptFlush() {
	const script = document.querySelector<HTMLScriptElement>(
		'script[data-analytics-script]'
	);
	if (!script || script.dataset.analyticsBound === 'true') return;
	script.dataset.analyticsBound = 'true';
	script.addEventListener('load', () => flushQueuedAnalytics(), { once: true });
}

export function initAnalytics() {
	if (initialized || typeof document === 'undefined') return;
	initialized = true;

	document.addEventListener('astro:page-load', () => {
		try {
			if (!isAnalyticsEnabled()) return;
			bindScriptFlush();
			captureFirstTouchAttribution();
			trackPageview();
		} catch {
			// Fail silently.
		}
	});

	document.addEventListener('click', event => {
		try {
			if (!isAnalyticsEnabled()) return;
			if (!(event.target instanceof Element)) return;
			const anchor = event.target.closest('a[href]');
			if (!(anchor instanceof HTMLAnchorElement)) return;
			const channel = classifyOutboundHref(anchor.getAttribute('href'));
			if (!channel) return;
			trackOutboundClick({
				channel,
				placement: resolvePlacement(anchor)
			});
		} catch {
			// Fail silently and never block outbound navigation.
		}
	});
}

initAnalytics();
