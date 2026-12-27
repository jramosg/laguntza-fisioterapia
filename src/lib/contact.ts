export const maxAttachments = 3;
export const maxAttachmentSize = 10 * 1024 * 1024;
export const maxTotalAttachmentSize = 15 * 1024 * 1024;

export function isAllowedAttachment(file: File) {
	return (
		file.size > 0 &&
		file.size <= maxAttachmentSize &&
		file.name.length <= 180 &&
		/\.(jpe?g|png|pdf|docx?|txt)$/i.test(file.name) &&
		!/[\u0000-\u001f\u007f\/\\\u202a-\u202e\u2066-\u2069]/.test(file.name)
	);
}

export type ContactLang = 'es' | 'eu';

export type ContactErrorDescriptor = {
	code?: string;
	isInputError?: boolean;
	isAttachmentInputError?: boolean;
	isTimeout?: boolean;
};

export type ContactErrorMessages = {
	status: string;
	attachment?: string;
};

export function getContactSuccessMessage(
	lang: ContactLang,
	delivered: boolean
): string {
	const eu = lang === 'eu';
	if (delivered) {
		return eu
			? 'Eskerrik asko. Zure mezua bidali da; lehenbailehen jarriko naiz zurekin harremanetan.'
			: 'Gracias. Tu mensaje se ha enviado; me pondré en contacto contigo lo antes posible.';
	}
	return eu
		? 'Formularioa baliozkotu da. Proba-ingurune honetan ez da emailik bidaltzen.'
		: 'Formulario validado. En este entorno de prueba no se envían correos.';
}

export function getContactErrorMessages(
	lang: ContactLang,
	error: ContactErrorDescriptor
): ContactErrorMessages {
	const eu = lang === 'eu';
	if (error.isTimeout) {
		return {
			status: eu
				? 'Bidalketak espero baino denbora gehiago behar izan du eta ezin izan da baieztatu. Zure testua mantendu dugu; saiatu berriro edo jarri harremanetan WhatsApp edo telefono bidez.'
				: 'El envío está tardando más de lo habitual y no se ha podido confirmar. Tu texto sigue aquí; vuelve a intentarlo o contáctame por WhatsApp o teléfono.'
		};
	}
	if (error.isAttachmentInputError) {
		return {
			attachment: eu
				? 'Erantsitako fitxategietako batek ez du baliozko formatua edo edukia. Erabili gehienez 3 JPG, PNG, PDF, DOC, DOCX edo TXT fitxategi (10 MiB bakoitzeko, 15 MiB guztira).'
				: 'Alguno de los archivos adjuntos no tiene un formato o contenido válido. Usa hasta 3 archivos JPG, PNG, PDF, DOC, DOCX o TXT (10 MiB por archivo, 15 MiB en total).',
			status: eu
				? 'Ezin izan dira erantsitako fitxategiak baliozkotu. Egiaztatu formatua eta tamaina, edo jarri harremanetan WhatsApp edo telefono bidez.'
				: 'No se han podido validar los archivos adjuntos. Comprueba su formato y tamaño, o contáctame por WhatsApp o teléfono.'
		};
	}
	switch (error.code) {
		case 'CONTENT_TOO_LARGE':
			return {
				attachment: eu
					? 'Fitxategiek gehieneko tamaina gainditzen dute (15 MiB guztira). Kendu bat edo aukeratu txikiagoak.'
					: 'Los archivos superan el tamaño máximo permitido (15 MiB en total). Quita alguno o elige archivos más pequeños.',
				status: eu
					? 'Bidalketak gehieneko tamaina gainditzen du (15 MiB guztira). Kendu fitxategiren bat edo aukeratu txikiagoak, edo jarri harremanetan WhatsApp edo telefono bidez.'
					: 'El envío supera el tamaño máximo permitido (15 MiB en total). Quita algún archivo o elige archivos más pequeños, o contáctame por WhatsApp o teléfono.'
			};
		case 'TOO_MANY_REQUESTS':
			return {
				status: eu
					? 'Eskaera gehiegi bidali dituzu denbora laburrean. Saiatu berriro minutu batzuk barru, edo jarri harremanetan WhatsApp edo telefono bidez.'
					: 'Has enviado varias solicitudes seguidas. Inténtalo de nuevo en unos minutos, o contáctame directamente por WhatsApp o teléfono.'
			};
		case 'SERVICE_UNAVAILABLE':
			return {
				status: eu
					? 'Formularioa ez dago erabilgarri une honetan. Zure testua mantendu dugu; jarri harremanetan WhatsApp edo telefono bidez.'
					: 'El formulario no está disponible en este momento. Tu texto sigue aquí; contáctame por WhatsApp o teléfono.'
			};
		case 'INTERNAL_SERVER_ERROR':
			return {
				status: eu
					? 'Errore tekniko bat gertatu da mezua bidaltzean. Zure testua mantendu dugu; saiatu berriro edo jarri harremanetan WhatsApp edo telefono bidez.'
					: 'Se ha producido un error técnico al enviar el mensaje. Tu texto sigue aquí; vuelve a intentarlo o contáctame por WhatsApp o teléfono.'
			};
		case 'BAD_REQUEST':
			return {
				status: error.isInputError
					? eu
						? 'Egiaztatu derrigorrezko eremuak eta pribatutasun-berrespena, eta saiatu berriro. Zalantzarik baduzu, jarri harremanetan WhatsApp edo telefono bidez.'
						: 'Revisa los campos obligatorios y la confirmación de privacidad, e inténtalo de nuevo. Si tienes dudas, contáctame por WhatsApp o teléfono.'
					: eu
						? 'Ezin izan da eskaera prozesatu. Egiaztatu datuak eta saiatu berriro, edo jarri harremanetan WhatsApp edo telefono bidez.'
						: 'No se ha podido procesar la solicitud. Revisa los datos e inténtalo de nuevo, o contáctame por WhatsApp o teléfono.'
			};
		default:
			return {
				status: eu
					? 'Konexio-errorea gertatu da. Egiaztatu Interneteko konexioa eta saiatu berriro; zure testua mantendu dugu. Nahiago baduzu, jarri harremanetan WhatsApp edo telefono bidez.'
					: 'Ha ocurrido un error de conexión. Comprueba tu conexión a internet e inténtalo de nuevo; tu texto sigue aquí. Si lo prefieres, contáctame por WhatsApp o teléfono.'
			};
	}
}
