import { defineMiddleware } from 'astro:middleware';
import { contactRateLimit } from './server/contact-delivery.ts';

function isContactActionRequest(url: URL) {
	const pathname = url.pathname.replace(/\/$/, '');
	if (pathname === '/_actions/contact') return true;
	const actionParam = url.searchParams.get('_action');
	return actionParam?.replace(/\/$/, '') === 'contact';
}

async function discardRequestBody(request: Request): Promise<boolean> {
	const reader = request.body?.getReader();
	if (!reader) return true;
	try {
		while (!(await reader.read()).done) {
			// Discard incoming chunks without retaining them so HTTP/1.1
			// keep-alive connections stay synchronized and clients receive 429 cleanly.
		}
		return true;
	} catch {
		return false;
	} finally {
		reader.releaseLock();
	}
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
		const drained = await discardRequestBody(context.request);
		const serialized = serializeActionResult({
			data: undefined,
			error: new ActionError({ code: 'TOO_MANY_REQUESTS' })
		});
		const headers: Record<string, string> = drained
			? {}
			: { Connection: 'close' };
		if (serialized.type === 'empty') {
			return new Response(null, { status: serialized.status, headers });
		}
		return new Response(serialized.body, {
			status: serialized.status,
			headers: {
				'Content-Type': serialized.contentType,
				...headers
			}
		});
	}
	context.locals.contactRateLimitChecked = true;
	return next();
});
