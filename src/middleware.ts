import { defineMiddleware } from 'astro:middleware';
import { contactRateLimit } from './server/contact-delivery.ts';

function isContactActionRequest(url: URL) {
	const pathname = url.pathname.replace(/\/$/, '');
	if (pathname === '/_actions/contact') return true;
	const actionParam = url.searchParams.get('_action');
	return actionParam?.replace(/\/$/, '') === 'contact';
}

export const onRequest = defineMiddleware(async (context, next) => {
	if (
		context.isPrerendered ||
		context.request.method !== 'POST' ||
		!isContactActionRequest(context.url)
	) {
		return next();
	}
	const { ActionError, getActionContext } = await import('astro:actions');
	const { action, serializeActionResult } = getActionContext(context);
	if (!action || action.name.replace(/\/$/, '') !== 'contact') {
		return next();
	}
	if (!contactRateLimit.allow(context.clientAddress)) {
		const serialized = serializeActionResult({
			data: undefined,
			error: new ActionError({ code: 'TOO_MANY_REQUESTS' })
		});
		if (serialized.type === 'empty') {
			return new Response(null, { status: serialized.status });
		}
		return new Response(serialized.body, {
			status: serialized.status,
			headers: { 'Content-Type': serialized.contentType }
		});
	}
	context.locals.contactRateLimitChecked = true;
	return next();
});
