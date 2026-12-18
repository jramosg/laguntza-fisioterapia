import { z } from 'astro/zod';
import {
	isAllowedAttachment,
	maxAttachments,
	maxTotalAttachmentSize
} from '../lib/contact.ts';
import { attachmentContentType } from './attachments.ts';

export const contactSchema = z.object({
	requestId: z.uuid(),
	lang: z.enum(['es', 'eu']),
	name: z.string().trim().min(1).max(120),
	email: z.email().max(254),
	phone: z
		.string()
		.trim()
		.max(32)
		.nullish()
		.transform(value => value || ''),
	message: z.string().trim().min(1).max(6000),
	attendanceCertificate: z
		.union([z.boolean(), z.string()])
		.nullish()
		.transform(
			value =>
				value === true || value === 'true' || value === 'on' || value === '1'
		)
		.default(false),
	privacyAcknowledged: z.literal('informed'),
	website: z
		.string()
		.max(200)
		.nullish()
		.transform(value => value || ''),
	attachments: z
		.array(
			z
				.instanceof(File)
				.refine(isAllowedAttachment, 'Invalid attachment')
				.refine(
					async file => Boolean(await attachmentContentType(file)),
					'Invalid attachment content'
				)
		)
		.max(maxAttachments)
		.refine(
			files =>
				files.reduce((total, file) => total + file.size, 0) <=
				maxTotalAttachmentSize,
			'Attachments exceed total size limit'
		)
		.default([])
});

export type ContactInput = z.infer<typeof contactSchema>;
