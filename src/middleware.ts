import { ActionError, getActionContext } from 'astro:actions';
import { defineMiddleware } from 'astro:middleware';
import { contactRateLimit } from './server/contact-delivery.ts';

export const onRequest = defineMiddleware((context, next) => {
	if (context.isPrerendered || context.request.method !== 'POST') {
		return next();
	}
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
