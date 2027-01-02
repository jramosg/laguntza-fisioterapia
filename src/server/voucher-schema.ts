import { z } from 'astro/zod';
import { VOUCHER_TIER_IDS } from '../config/voucher.ts';

export const voucherRequestSchema = z.object({
	requestId: z.uuid(),
	lang: z.enum(['es', 'eu']),
	tier: z.enum(VOUCHER_TIER_IDS),
	name: z.string().trim().min(1).max(120),
	email: z.email().max(254),
	phone: z
		.string()
		.trim()
		.max(32)
		.nullish()
		.transform(value => value || ''),
	recipientName: z.string().trim().min(1).max(120),
	dedication: z
		.string()
		.trim()
		.max(400)
		.nullish()
		.transform(value => value || ''),
	privacyAcknowledged: z.literal('informed'),
	website: z
		.string()
		.max(200)
		.nullish()
		.transform(value => value || '')
});

export type VoucherRequestInput = z.infer<typeof voucherRequestSchema>;
