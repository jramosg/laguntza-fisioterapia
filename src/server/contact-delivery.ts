import { EMAIL_ENABLED, getSecret } from 'astro:env/server';
import { Resend } from 'resend';
import { processContact, ContactRateLimit } from './contact.ts';
import type { ContactInput } from './contact-schema.ts';
import { processVoucherRequest } from './voucher.ts';
import type { VoucherRequestInput } from './voucher-schema.ts';

const limiter = new ContactRateLimit();

export class ContactSubmissionError extends Error {
	constructor(public status: 400 | 429 | 503 | 500) {
		super('Contact submission failed');
	}
}

function getEmailSettings() {
	return {
		enabled: EMAIL_ENABLED,
		from: getSecret('FROM_EMAIL'),
		companyEmail: getSecret('COMPANY_EMAIL'),
		bcc: getSecret('BCC_EMAIL')
	};
}

function guardDelivery(website: string, address: string) {
	if (website) throw new ContactSubmissionError(400);
	if (EMAIL_ENABLED) {
		if (!limiter.allow(address)) throw new ContactSubmissionError(429);
		if (
			!getSecret('RESEND_API_KEY') ||
			!getSecret('FROM_EMAIL') ||
			!getSecret('COMPANY_EMAIL')
		)
			throw new ContactSubmissionError(503);
	}
}

export async function submitContact(input: ContactInput, address: string) {
	guardDelivery(input.website, address);
	try {
		return await processContact(input, getEmailSettings(), (message, options) =>
			new Resend(getSecret('RESEND_API_KEY')).emails.send(message, options)
		);
	} catch {
		console.error('Contact email delivery failed');
		throw new ContactSubmissionError(500);
	}
}

export async function submitVoucherRequest(
	input: VoucherRequestInput,
	address: string
) {
	guardDelivery(input.website, address);
	try {
		return await processVoucherRequest(
			input,
			getEmailSettings(),
			(message, options) =>
				new Resend(getSecret('RESEND_API_KEY')).emails.send(message, options)
		);
	} catch {
		console.error('Voucher email delivery failed');
		throw new ContactSubmissionError(500);
	}
}
