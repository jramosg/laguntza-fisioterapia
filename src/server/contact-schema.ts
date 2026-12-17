import { z } from 'astro/zod';
import {
	consultationServiceSlugs,
	preferredTimeWindowIds
} from '../config/schedule.ts';
import {
	isAllowedAttachment,
	maxAttachments,
	maxTotalAttachmentSize
} from '../lib/contact.ts';
import { attachmentContentType } from './attachments.ts';

const emailFormat = z.email().max(254);

export const contactSchema = z
	.object({
		requestId: z.uuid(),
		lang: z.enum(['es', 'eu']),
		name: z.string().trim().min(1).max(120),
		email: z
			.string()
			.trim()
			.max(254)
			.nullish()
			.transform(value => value || '')
			.refine(
				value => value === '' || emailFormat.safeParse(value).success,
				'Invalid email'
			),
		phone: z
			.string()
			.trim()
			.max(32)
			.nullish()
			.transform(value => value || ''),
		service: z
			.union([z.literal(''), z.enum(consultationServiceSlugs)])
			.nullish()
			.transform(value => value || ''),
		preferredWindows: z
			.array(z.enum(preferredTimeWindowIds))
			.max(preferredTimeWindowIds.length)
			.default([]),
		message: z.string().trim().min(1).max(6000),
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
	})
	.refine(data => Boolean(data.email || data.phone), {
		message: 'At least one contact method (email or phone) is required',
		path: ['phone']
	});

export type ContactInput = z.infer<typeof contactSchema>;
