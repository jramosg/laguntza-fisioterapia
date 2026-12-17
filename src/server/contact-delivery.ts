import { EMAIL_ENABLED, getSecret } from 'astro:env/server';
import { Resend } from 'resend';
import { attachmentContentType } from './attachments.ts';
import { processContact, ContactRateLimit } from './contact.ts';
import type { ContactInput } from './contact-schema.ts';

export const contactRateLimit = new ContactRateLimit();

export class ContactSubmissionError extends Error {
	constructor(public status: 400 | 429 | 503 | 500) {
		super('Contact submission failed');
	}
}

export async function submitContact(
	input: ContactInput,
	address: string,
	options?: { rateLimitChecked?: boolean }
) {
	if (input.website) throw new ContactSubmissionError(400);
	if (!options?.rateLimitChecked && !contactRateLimit.allow(address)) {
		throw new ContactSubmissionError(429);
	}
	if (
		EMAIL_ENABLED &&
		(!getSecret('RESEND_API_KEY') ||
			!getSecret('FROM_EMAIL') ||
			!getSecret('COMPANY_EMAIL'))
	) {
		throw new ContactSubmissionError(503);
	}
	const contentTypes: string[] = [];
	for (const file of input.attachments) {
		const contentType = await attachmentContentType(file);
		if (!contentType) throw new ContactSubmissionError(400);
		contentTypes.push(contentType);
	}
	try {
		return await processContact(
			input,
			{
				enabled: EMAIL_ENABLED,
				from: getSecret('FROM_EMAIL'),
				companyEmail: getSecret('COMPANY_EMAIL'),
				bcc: getSecret('BCC_EMAIL')
			},
			(message, sendOptions) =>
				new Resend(getSecret('RESEND_API_KEY')).emails.send(
					message,
					sendOptions
				),
			contentTypes
		);
	} catch {
		console.error('Contact email delivery failed');
		throw new ContactSubmissionError(500);
	}
}
