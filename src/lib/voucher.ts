import {
	DEFAULT_VOUCHER_TIER,
	VOUCHER_CONTENT,
	type VoucherLang,
	type VoucherTier,
	type VoucherTierId
} from '../config/voucher.ts';
import { buildWhatsAppUrl } from './whatsapp-booking.ts';

export function getVoucherTier(
	lang: VoucherLang,
	tierId: VoucherTierId = DEFAULT_VOUCHER_TIER
): VoucherTier {
	const tiers = VOUCHER_CONTENT[lang].tiers;
	return tiers.find(tier => tier.id === tierId) ?? tiers[1];
}

export function formatVoucherWhatsAppMessage(
	lang: VoucherLang,
	tierId: VoucherTierId = DEFAULT_VOUCHER_TIER
): string {
	const tier = getVoucherTier(lang, tierId);
	if (lang === 'eu') {
		const packagePhrase =
			tier.sessions === 1 ? 'saio bateko' : `${tier.sessions} saioko`;
		return `Kaixo Jokin, ${packagePhrase} fisioterapia opari-bonoa eskatu nahiko nuke. Nola ordaindu eta jaso dezaket?`;
	}
	return `Hola Jokin, me gustaría pedir un bono regalo de ${tier.label.toLowerCase()} de fisioterapia. ¿Cómo puedo pagarlo y recogerlo?`;
}

export function buildVoucherWhatsAppUrl(
	baseUrl: string,
	lang: VoucherLang,
	tierId: VoucherTierId = DEFAULT_VOUCHER_TIER
): string {
	return buildWhatsAppUrl(baseUrl, formatVoucherWhatsAppMessage(lang, tierId));
}
