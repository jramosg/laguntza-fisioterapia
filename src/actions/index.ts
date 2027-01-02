import { defineAction, ActionError } from 'astro:actions';
import { contactSchema } from '../server/contact-schema.ts';
import { voucherRequestSchema } from '../server/voucher-schema.ts';
import {
	submitContact,
	submitVoucherRequest,
	ContactSubmissionError
} from '../server/contact-delivery.ts';

const errorCodes = {
	400: 'BAD_REQUEST',
	429: 'TOO_MANY_REQUESTS',
	503: 'SERVICE_UNAVAILABLE',
	500: 'INTERNAL_SERVER_ERROR'
} as const;

function toActionError(error: unknown) {
	const status = error instanceof ContactSubmissionError ? error.status : 500;
	return new ActionError({ code: errorCodes[status] });
}

export const server = {
	contact: defineAction({
		accept: 'form',
		input: contactSchema,
		handler: async (input, context) => {
			try {
				return await submitContact(input, context.clientAddress);
			} catch (error) {
				throw toActionError(error);
			}
		}
	}),
	voucherRequest: defineAction({
		accept: 'form',
		input: voucherRequestSchema,
		handler: async (input, context) => {
			try {
				return await submitVoucherRequest(input, context.clientAddress);
			} catch (error) {
				throw toActionError(error);
			}
		}
	})
};
