import { WhatsApp } from '@config/company';
import { treatments } from '@config/treatments';
import {
	buildWhatsAppUrl,
	formatBookingMessage,
	resolveTreatmentName,
	type BookingLang
} from './whatsapp-booking';

export function resolveServiceTreatment(
	lang: BookingLang,
	serviceOrPath?: string | URL
): string | undefined {
	return resolveTreatmentName(lang, serviceOrPath, treatments);
}

export function getServiceBookingUrl(
	lang: BookingLang,
	serviceOrPath?: string | URL
): string {
	const treatment = resolveServiceTreatment(lang, serviceOrPath);
	return buildWhatsAppUrl(WhatsApp.url, formatBookingMessage(lang, treatment));
}
