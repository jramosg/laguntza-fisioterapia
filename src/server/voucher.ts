import type { CreateEmailOptions } from 'resend';
import type { EmailSettings, SendEmail } from './contact.ts';
import type { VoucherRequestInput } from './voucher-schema.ts';
import {
	generateVoucherReference,
	renderVoucherBuyerEmail,
	renderVoucherClinicEmail,
	voucherEmailSubjects
} from './voucher-emails.ts';

export async function processVoucherRequest(
	input: VoucherRequestInput,
	settings: EmailSettings,
	send: SendEmail
) {
	const reference = generateVoucherReference(input.requestId);
	if (!settings.enabled) return { delivered: false, reference };
	if (!settings.from || !settings.companyEmail)
		throw new Error('mail-not-configured');

	const company = settings.companyEmail
		.split(',')
		.map(email => email.trim())
		.filter(Boolean);
	if (!company.length) throw new Error('mail-not-configured');

	const bcc = settings.bcc
		?.split(',')
		.map(email => email.trim())
		.filter(Boolean);

	const subjects = voucherEmailSubjects(input.lang, reference);
	const clinicMessage: CreateEmailOptions = {
		from: settings.from,
		to: [...new Set(company)],
		replyTo: input.email,
		subject: subjects.clinic,
		...renderVoucherClinicEmail(input, reference),
		...(bcc?.length ? { bcc } : {})
	};

	const clinicResult = await send(clinicMessage, {
		idempotencyKey: `laguntza-voucher:${input.requestId}:clinic`
	});
	if (clinicResult.error || !clinicResult.data?.id)
		throw new Error('mail-delivery-failed');

	try {
		const buyerResult = await send(
			{
				from: settings.from,
				to: [input.email],
				replyTo: 'info@laguntzafisioterapia.com',
				subject: subjects.buyer,
				...renderVoucherBuyerEmail(input, reference)
			},
			{ idempotencyKey: `laguntza-voucher:${input.requestId}:buyer` }
		);
		if (buyerResult.error || !buyerResult.data?.id)
			console.error('Voucher buyer confirmation delivery failed');
	} catch {
		console.error('Voucher buyer confirmation delivery failed');
	}

	return { delivered: true, reference };
}
