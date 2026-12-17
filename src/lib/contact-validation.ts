export const CONTACT_FIELD_LIMITS = {
	name: 120,
	email: 254,
	phone: 32,
	message: 6000
} as const;

export type ContactFieldName =
	'name' | 'email' | 'phone' | 'message' | 'privacyAcknowledged';

export type ContactErrorField = ContactFieldName | 'attachments';

export interface ContactFormValues {
	name: string;
	email: string;
	phone: string;
	message: string;
	privacyAcknowledged: boolean;
}

export interface ContactFormMessages {
	nameRequired: string;
	nameMax: string;
	emailRequired: string;
	emailInvalid: string;
	emailMax: string;
	phoneMax: string;
	messageRequired: string;
	messageMax: string;
	privacyRequired: string;
	attachmentTooLarge: string;
	attachmentInvalidFile: string;
	attachmentMaxCount: string;
	attachmentMaxTotal: string;
	attachmentSubmit: string;
	attachmentInvalidContent: string;
	validationGeneric: string;
	rateLimit: string;
	deliveryPrefix: string;
	deliveryWhatsapp: string;
	sending: string;
	delivered: string;
	validated: string;
}

export interface InputErrorLike {
	fields?: Record<string, string[] | undefined>;
	issues?: ReadonlyArray<{
		code?: string;
		path?: ReadonlyArray<PropertyKey>;
		message?: string;
	}>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getContactFormMessages(
	t: (key: string) => string
): ContactFormMessages {
	return {
		nameRequired: t('contact.form.error.name-required'),
		nameMax: t('contact.form.error.name-max'),
		emailRequired: t('contact.form.error.email-required'),
		emailInvalid: t('contact.form.error.email-invalid'),
		emailMax: t('contact.form.error.email-max'),
		phoneMax: t('contact.form.error.phone-max'),
		messageRequired: t('contact.form.error.message-required'),
		messageMax: t('contact.form.error.message-max'),
		privacyRequired: t('contact.form.error.privacy-required'),
		attachmentTooLarge: t('contact.form.error.attachment-too-large'),
		attachmentInvalidFile: t('contact.form.error.attachment-invalid-file'),
		attachmentMaxCount: t('contact.form.error.attachment-max-count'),
		attachmentMaxTotal: t('contact.form.error.attachment-max-total'),
		attachmentSubmit: t('contact.form.error.attachment-submit'),
		attachmentInvalidContent: t(
			'contact.form.error.attachment-invalid-content'
		),
		validationGeneric: t('contact.form.error.validation-generic'),
		rateLimit: t('contact.form.error.rate-limit'),
		deliveryPrefix: t('contact.form.error.delivery-prefix'),
		deliveryWhatsapp: t('contact.form.error.delivery-whatsapp'),
		sending: t('contact.form.status.sending'),
		delivered: t('contact.form.status.delivered'),
		validated: t('contact.form.status.validated')
	};
}

export function formatMessage(
	template: string,
	values: Record<string, string>
): string {
	return template.replace(
		/\{(\w+)\}/g,
		(match, key: string) => values[key] ?? match
	);
}

export function validateContactField(
	field: ContactFieldName,
	value: string | boolean,
	messages: ContactFormMessages
): string {
	if (field === 'privacyAcknowledged') {
		return value === true ? '' : messages.privacyRequired;
	}
	const text = typeof value === 'string' ? value : '';
	const trimmed = text.trim();
	switch (field) {
		case 'name':
			if (!trimmed) return messages.nameRequired;
			if (trimmed.length > CONTACT_FIELD_LIMITS.name) return messages.nameMax;
			return '';
		case 'email':
			if (!trimmed) return messages.emailRequired;
			if (text.length > CONTACT_FIELD_LIMITS.email) return messages.emailMax;
			if (!EMAIL_PATTERN.test(text)) return messages.emailInvalid;
			return '';
		case 'phone':
			if (trimmed.length > CONTACT_FIELD_LIMITS.phone) return messages.phoneMax;
			return '';
		case 'message':
			if (!trimmed) return messages.messageRequired;
			if (trimmed.length > CONTACT_FIELD_LIMITS.message)
				return messages.messageMax;
			return '';
	}
}

export function validateContactForm(
	values: ContactFormValues,
	messages: ContactFormMessages
): Partial<Record<ContactFieldName, string>> {
	const errors: Partial<Record<ContactFieldName, string>> = {};
	const fields: ContactFieldName[] = [
		'name',
		'email',
		'phone',
		'message',
		'privacyAcknowledged'
	];
	for (const field of fields) {
		const error = validateContactField(field, values[field], messages);
		if (error) errors[field] = error;
	}
	return errors;
}

export function mapServerInputErrors(
	inputError: InputErrorLike,
	values: ContactFormValues,
	messages: ContactFormMessages
): Partial<Record<ContactErrorField, string>> {
	const mapped: Partial<Record<ContactErrorField, string>> = {};
	const fields = inputError.fields ?? {};
	const issues = inputError.issues ?? [];
	const issuesFor = (field: ContactErrorField) =>
		issues.filter(issue => String(issue.path?.[0] ?? '') === field);

	if (fields.name?.length) {
		const fieldIssues = issuesFor('name');
		const tooBig =
			fieldIssues.some(issue => issue.code === 'too_big') ||
			values.name.trim().length > CONTACT_FIELD_LIMITS.name;
		mapped.name = tooBig ? messages.nameMax : messages.nameRequired;
	}

	if (fields.email?.length) {
		const fieldIssues = issuesFor('email');
		const tooBig =
			fieldIssues.some(issue => issue.code === 'too_big') ||
			values.email.length > CONTACT_FIELD_LIMITS.email;
		if (tooBig) mapped.email = messages.emailMax;
		else if (!values.email.trim()) mapped.email = messages.emailRequired;
		else mapped.email = messages.emailInvalid;
	}

	if (fields.phone?.length) {
		mapped.phone = messages.phoneMax;
	}

	if (fields.message?.length) {
		const fieldIssues = issuesFor('message');
		const tooBig =
			fieldIssues.some(issue => issue.code === 'too_big') ||
			values.message.trim().length > CONTACT_FIELD_LIMITS.message;
		mapped.message = tooBig ? messages.messageMax : messages.messageRequired;
	}

	if (fields.privacyAcknowledged?.length) {
		mapped.privacyAcknowledged = messages.privacyRequired;
	}

	if (fields.attachments?.length) {
		const fieldIssues = issuesFor('attachments');
		const rawMessages = fields.attachments;
		if (
			rawMessages.some(message =>
				message.includes('Attachments exceed total size limit')
			)
		) {
			mapped.attachments = messages.attachmentMaxTotal;
		} else if (
			fieldIssues.some(
				issue => issue.code === 'too_big' && issue.path?.length === 1
			)
		) {
			mapped.attachments = messages.attachmentMaxCount;
		} else if (
			rawMessages.some(message =>
				message.includes('Invalid attachment content')
			)
		) {
			mapped.attachments = messages.attachmentInvalidContent;
		} else {
			mapped.attachments = messages.attachmentSubmit;
		}
	}

	return mapped;
}

export function mergeDescribedBy(
	existing: string | null,
	token: string
): string {
	const tokens = (existing ?? '')
		.split(/\s+/)
		.map(part => part.trim())
		.filter(Boolean);
	if (!tokens.includes(token)) tokens.push(token);
	return tokens.join(' ');
}

export function removeDescribedBy(
	existing: string | null,
	token: string
): string {
	return (existing ?? '')
		.split(/\s+/)
		.map(part => part.trim())
		.filter(part => part && part !== token)
		.join(' ');
}
