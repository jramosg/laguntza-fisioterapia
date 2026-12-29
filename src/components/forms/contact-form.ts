import { actions, isInputError } from 'astro:actions';
import {
	isAllowedAttachment,
	maxAttachments,
	maxAttachmentSize,
	maxTotalAttachmentSize
} from '@lib/contact';
import {
	formatMessage,
	mapServerInputErrors,
	mergeDescribedBy,
	removeDescribedBy,
	validateContactField,
	validateContactForm,
	type ContactErrorField,
	type ContactFieldName,
	type ContactFormMessages,
	type ContactFormValues
} from '@lib/contact-validation';

const FIELD_ORDER: ContactFieldName[] = [
	'name',
	'email',
	'phone',
	'message',
	'privacyAcknowledged'
];

const ERROR_ORDER: ContactErrorField[] = [
	'name',
	'email',
	'phone',
	'message',
	'attachments',
	'privacyAcknowledged'
];

const FALLBACK_MESSAGES: Record<'eu' | 'es', ContactFormMessages> = {
	eu: {
		nameRequired: 'Idatzi zure izena.',
		nameMax: 'Izenak gehienez 120 karaktere izan ditzake.',
		emailRequired: 'Idatzi zure email helbidea.',
		emailInvalid: 'Idatzi baliozko email helbide bat.',
		emailMax: 'Email helbideak gehienez 254 karaktere izan ditzake.',
		phoneMax: 'Telefonoak gehienez 32 karaktere izan ditzake.',
		messageRequired: 'Idatzi zure mezua.',
		messageMax: 'Mezuak gehienez 6.000 karaktere izan ditzake.',
		privacyRequired:
			'Berretsi pribatutasunari buruzko informazioa jaso duzula.',
		attachmentTooLarge:
			'«{name}» fitxategiak 10 MiB baino gehiago ditu. Aukeratu txikiago bat.',
		attachmentInvalidFile:
			'Ezin da «{name}» erantsi. Erabili hutsik ez dagoen JPG, PNG, PDF, DOC, DOCX edo TXT fitxategi bat, baliozko izenarekin.',
		attachmentMaxCount:
			'Gehienez 3 fitxategi erantsi ditzakezu. Kendu bat beste bat gehitzeko.',
		attachmentMaxTotal:
			'Fitxategiek ezin dute 15 MiB baino gehiago izan guztira. Kendu bat edo aukeratu txikiagoak.',
		attachmentSubmit:
			'Erantsi gehienez 3 JPG, PNG, PDF, DOC, DOCX edo TXT fitxategi: 10 MiB gehienez bakoitzeko eta 15 MiB guztira. Egiaztatu fitxategien formatua ere.',
		attachmentInvalidContent:
			'Erantsitako fitxategiren baten edukia ez dator bat formatuarekin. Erabili baliozko JPG, PNG, PDF, DOC, DOCX edo TXT fitxategiak.',
		validationGeneric:
			'Ezin izan da formularioa baliozkotu. Berrikusi datuak eta saiatu berriro.',
		rateLimit: 'Eskaera gehiegi. Saiatu berriro minutu batzuk barru.',
		deliveryPrefix:
			'Ezin izan da bidalketa baieztatu. Zure testua hemen dago oraindik; saiatu berriro edo',
		deliveryWhatsapp: 'idatzi WhatsApp bidez ({phone}) ↗',
		sending: 'Bidaltzen…',
		delivered:
			'Eskerrik asko. Zure mezua bidali da; lehenbailehen jarriko naiz zurekin harremanetan.',
		validated:
			'Formularioa baliozkotu da. Proba-ingurune honetan ez da emailik bidaltzen.'
	},
	es: {
		nameRequired: 'Escribe tu nombre.',
		nameMax: 'El nombre no puede superar los 120 caracteres.',
		emailRequired: 'Escribe tu dirección de email.',
		emailInvalid: 'Escribe una dirección de email válida.',
		emailMax: 'El email no puede superar los 254 caracteres.',
		phoneMax: 'El teléfono no puede superar los 32 caracteres.',
		messageRequired: 'Escribe tu mensaje.',
		messageMax: 'El mensaje no puede superar los 6.000 caracteres.',
		privacyRequired: 'Confirma que has recibido la información de privacidad.',
		attachmentTooLarge:
			'«{name}» supera los 10 MiB. Elige un archivo más pequeño.',
		attachmentInvalidFile:
			'No se puede adjuntar «{name}». Elige un JPG, PNG, PDF, DOC, DOCX o TXT que no esté vacío y tenga un nombre válido.',
		attachmentMaxCount:
			'Puedes adjuntar hasta 3 archivos. Quita uno para añadir otro.',
		attachmentMaxTotal:
			'Los archivos superan los 15 MiB en total. Quita alguno o elige archivos más pequeños.',
		attachmentSubmit:
			'Adjunta hasta 3 archivos JPG, PNG, PDF, DOC, DOCX o TXT: 10 MiB por archivo y 15 MiB en total. Comprueba también el formato de los archivos.',
		attachmentInvalidContent:
			'El contenido de alguno de los archivos adjuntos no coincide con su formato. Usa archivos JPG, PNG, PDF, DOC, DOCX o TXT válidos.',
		validationGeneric:
			'No se ha podido validar el formulario. Revisa los datos e inténtalo de nuevo.',
		rateLimit:
			'Has enviado varias solicitudes. Inténtalo de nuevo en unos minutos.',
		deliveryPrefix:
			'No se ha podido confirmar el envío. Tu texto sigue aquí; vuelve a intentarlo o',
		deliveryWhatsapp: 'escríbeme por WhatsApp ({phone}) ↗',
		sending: 'Enviando…',
		delivered:
			'Gracias. Tu mensaje se ha enviado; me pondré en contacto contigo lo antes posible.',
		validated:
			'Formulario validado. En este entorno de prueba no se envían correos.'
	}
};

function parseMessages(
	raw: string | undefined,
	lang: 'eu' | 'es'
): ContactFormMessages {
	const fallback = FALLBACK_MESSAGES[lang];
	if (!raw) return fallback;
	try {
		const parsed = JSON.parse(raw) as Partial<ContactFormMessages>;
		return { ...fallback, ...parsed };
	} catch {
		return fallback;
	}
}

class LaguntzaContact extends HTMLElement {
	private lifecycle?: AbortController;
	private submission?: { fingerprint: string; id: string };
	private selectedFiles: File[] = [];
	connectedCallback() {
		this.lifecycle?.abort();
		this.lifecycle = new AbortController();
		const form = this.querySelector('form');
		const button = this.querySelector<HTMLButtonElement>('button[type=submit]');
		const label = this.querySelector<HTMLElement>('[data-submit-label]');
		const status = this.querySelector<HTMLElement>('.form-status');
		if (!form || !button || !label || !status) return;
		form.noValidate = true;
		const eu = this.dataset.lang === 'eu';
		const messages = parseMessages(this.dataset.messages, eu ? 'eu' : 'es');
		const whatsappUrl = this.dataset.whatsappUrl || 'https://wa.me/34688734113';
		const whatsappName = this.dataset.whatsappName || '688 734 113';
		const originalLabel = label.textContent;
		const signal = this.lifecycle.signal;
		const attachments = this.querySelector<HTMLElement>('.attachment-options');
		const picker = this.querySelector<HTMLButtonElement>(
			'[data-attachment-picker]'
		);
		const input = this.querySelector<HTMLInputElement>('input[type=file]');
		const list = this.querySelector<HTMLUListElement>('.attachment-list');
		const template = this.querySelector<HTMLTemplateElement>(
			'[data-attachment-template]'
		);
		const count = this.querySelector<HTMLElement>('[data-attachment-count]');
		const fileError = this.querySelector<HTMLElement>('.attachment-error');

		const nameInput = this.querySelector<HTMLInputElement>('#name');
		const emailInput = this.querySelector<HTMLInputElement>('#email');
		const phoneInput = this.querySelector<HTMLInputElement>('#phone');
		const messageInput = this.querySelector<HTMLTextAreaElement>('#message');
		const privacyInput = this.querySelector<HTMLInputElement>(
			'#privacy-acknowledged'
		);

		const fieldControls: Record<
			ContactFieldName,
			{
				control: HTMLInputElement | HTMLTextAreaElement | null;
				errorEl: HTMLElement | null;
				errorId: string;
			}
		> = {
			name: {
				control: nameInput,
				errorEl: this.querySelector<HTMLElement>('#name-error'),
				errorId: 'name-error'
			},
			email: {
				control: emailInput,
				errorEl: this.querySelector<HTMLElement>('#email-error'),
				errorId: 'email-error'
			},
			phone: {
				control: phoneInput,
				errorEl: this.querySelector<HTMLElement>('#phone-error'),
				errorId: 'phone-error'
			},
			message: {
				control: messageInput,
				errorEl: this.querySelector<HTMLElement>('#message-error'),
				errorId: 'message-error'
			},
			privacyAcknowledged: {
				control: privacyInput,
				errorEl: this.querySelector<HTMLElement>('#privacy-acknowledged-error'),
				errorId: 'privacy-acknowledged-error'
			}
		};

		const readValues = (): ContactFormValues => ({
			name: nameInput?.value ?? '',
			email: emailInput?.value ?? '',
			phone: phoneInput?.value ?? '',
			message: messageInput?.value ?? '',
			privacyAcknowledged: Boolean(privacyInput?.checked)
		});

		const setFieldError = (field: ContactFieldName, message = '') => {
			const entry = fieldControls[field];
			const { control, errorEl, errorId } = entry;
			if (!control || !errorEl) return;
			if (message) {
				errorEl.textContent = message;
				errorEl.hidden = false;
				control.setAttribute('aria-invalid', 'true');
				control.setAttribute(
					'aria-describedby',
					mergeDescribedBy(control.getAttribute('aria-describedby'), errorId)
				);
			} else {
				errorEl.textContent = '';
				errorEl.hidden = true;
				control.removeAttribute('aria-invalid');
				const nextDescribedBy = removeDescribedBy(
					control.getAttribute('aria-describedby'),
					errorId
				);
				if (nextDescribedBy)
					control.setAttribute('aria-describedby', nextDescribedBy);
				else control.removeAttribute('aria-describedby');
			}
		};

		const clearAllFieldErrors = () => {
			for (const field of FIELD_ORDER) setFieldError(field);
		};

		const focusFirstInvalid = (
			errors: Partial<Record<ContactErrorField, string>>
		) => {
			for (const field of ERROR_ORDER) {
				if (!errors[field]) continue;
				if (field === 'attachments') {
					picker?.focus();
					return;
				}
				fieldControls[field].control?.focus();
				return;
			}
		};

		for (const field of FIELD_ORDER) {
			const { control } = fieldControls[field];
			if (!control) continue;
			const eventName = field === 'privacyAcknowledged' ? 'change' : 'input';
			control.addEventListener(
				eventName,
				() => {
					if (control.getAttribute('aria-invalid') !== 'true') return;
					const value =
						field === 'privacyAcknowledged'
							? Boolean((control as HTMLInputElement).checked)
							: control.value;
					const error = validateContactField(field, value, messages);
					setFieldError(field, error);
				},
				{ signal }
			);
		}

		const formatSize = (size: number) => {
			const mib = size >= 1024 ** 2;
			const value = mib ? size / 1024 ** 2 : Math.max(1, size / 1024);
			return `${new Intl.NumberFormat(eu ? 'eu' : 'es', {
				maximumFractionDigits: mib ? 1 : 0
			}).format(value)} ${mib ? 'MiB' : 'KiB'}`;
		};
		const showFileError = (message = '') => {
			if (!fileError || !picker) return;
			fileError.textContent = message;
			fileError.hidden = !message;
			picker.toggleAttribute('data-error', Boolean(message));
			if (message) picker.setAttribute('aria-invalid', 'true');
			else picker.removeAttribute('aria-invalid');
		};
		const renderFiles = () => {
			if (!list || !template || !count) return;
			list.replaceChildren();
			list.hidden = this.selectedFiles.length === 0;
			this.selectedFiles.forEach((file, index) => {
				const row = template.content.cloneNode(true) as DocumentFragment;
				row.querySelector('[data-file-name]')!.textContent = file.name;
				row.querySelector('[data-file-size]')!.textContent = formatSize(
					file.size
				);
				const remove =
					row.querySelector<HTMLButtonElement>('[data-file-remove]')!;
				remove.setAttribute(
					'aria-label',
					`${eu ? 'Kendu' : 'Quitar'} ${file.name}`
				);
				remove.addEventListener('click', () => {
					this.selectedFiles.splice(index, 1);
					showFileError();
					renderFiles();
					const remaining =
						list.querySelectorAll<HTMLButtonElement>('[data-file-remove]');
					(remaining[Math.min(index, remaining.length - 1)] ?? picker)?.focus();
				});
				list.append(row);
			});
			const total = this.selectedFiles.reduce(
				(size, file) => size + file.size,
				0
			);
			count.textContent = this.selectedFiles.length
				? eu
					? `${this.selectedFiles.length} / ${maxAttachments} fitxategi · ${formatSize(total)} guztira`
					: `${this.selectedFiles.length} de ${maxAttachments} archivos · ${formatSize(total)} en total`
				: '';
		};
		const addFiles = (incoming: File[]) => {
			if (!incoming.length) return;
			const next = [...this.selectedFiles];
			for (const file of incoming) {
				if (file.size > maxAttachmentSize) {
					showFileError(
						formatMessage(messages.attachmentTooLarge, { name: file.name })
					);
					return;
				}
				if (!isAllowedAttachment(file)) {
					showFileError(
						formatMessage(messages.attachmentInvalidFile, { name: file.name })
					);
					return;
				}
				if (
					!next.some(
						current =>
							current.name === file.name &&
							current.size === file.size &&
							current.lastModified === file.lastModified
					)
				)
					next.push(file);
			}
			if (next.length > maxAttachments) {
				showFileError(messages.attachmentMaxCount);
				return;
			}
			if (
				next.reduce((size, file) => size + file.size, 0) >
				maxTotalAttachmentSize
			) {
				showFileError(messages.attachmentMaxTotal);
				return;
			}
			this.selectedFiles = next;
			showFileError();
			renderFiles();
		};
		picker?.addEventListener('click', () => input?.click(), { signal });
		input?.addEventListener(
			'change',
			() => {
				addFiles(Array.from(input.files ?? []));
				input.value = '';
			},
			{ signal }
		);
		if (attachments) {
			let dragDepth = 0;
			attachments.addEventListener(
				'dragenter',
				event => {
					if (!event.dataTransfer?.types.includes('Files')) return;
					event.preventDefault();
					dragDepth++;
					attachments.setAttribute('data-dragging', '');
				},
				{ signal }
			);
			attachments.addEventListener(
				'dragover',
				event => {
					if (!event.dataTransfer?.types.includes('Files')) return;
					event.preventDefault();
					event.dataTransfer.dropEffect = 'copy';
				},
				{ signal }
			);
			attachments.addEventListener(
				'dragleave',
				() => {
					dragDepth = Math.max(0, dragDepth - 1);
					if (!dragDepth) attachments.removeAttribute('data-dragging');
				},
				{ signal }
			);
			attachments.addEventListener(
				'drop',
				event => {
					event.preventDefault();
					dragDepth = 0;
					attachments.removeAttribute('data-dragging');
					addFiles(Array.from(event.dataTransfer?.files ?? []));
				},
				{ signal }
			);
		}
		form.addEventListener(
			'reset',
			() => {
				this.selectedFiles = [];
				clearAllFieldErrors();
				showFileError();
				renderFiles();
			},
			{ signal }
		);
		renderFiles();
		const showStatus = (
			message: string,
			options: { error?: boolean; whatsappLink?: boolean } = {}
		) => {
			const { error = false, whatsappLink = false } = options;
			if (whatsappLink) {
				const link = document.createElement('a');
				link.href = whatsappUrl;
				link.target = '_blank';
				link.rel = 'noopener noreferrer';
				link.textContent = formatMessage(messages.deliveryWhatsapp, {
					phone: whatsappName
				});
				status.replaceChildren(document.createTextNode(`${message} `), link);
			} else {
				status.replaceChildren(document.createTextNode(message));
			}
			status.hidden = false;
			status.toggleAttribute('data-error', error);
			status.focus();
		};
		form.addEventListener(
			'submit',
			async event => {
				event.preventDefault();
				if (button.disabled) return;
				const values = readValues();
				const clientErrors: Partial<Record<ContactErrorField, string>> =
					validateContactForm(values, messages);
				const files = [...this.selectedFiles];
				if (
					files.length > maxAttachments ||
					files.reduce((total, file) => total + file.size, 0) >
						maxTotalAttachmentSize ||
					files.some(file => !isAllowedAttachment(file))
				) {
					clientErrors.attachments = messages.attachmentSubmit;
				}
				for (const field of FIELD_ORDER) {
					setFieldError(field, clientErrors[field] ?? '');
				}
				if (clientErrors.attachments) {
					showFileError(clientErrors.attachments);
				} else {
					showFileError();
				}
				if (Object.keys(clientErrors).length > 0) {
					status.hidden = true;
					focusFirstInvalid(clientErrors);
					return;
				}
				const data = new FormData(form);
				data.delete('attachments');
				files.forEach(file => data.append('attachments', file));
				const fingerprint = JSON.stringify([
					data.get('name'),
					data.get('email'),
					data.get('phone'),
					data.get('message'),
					data.get('lang'),
					files.map(file => [file.name, file.size, file.lastModified])
				]);
				if (this.submission?.fingerprint !== fingerprint) {
					this.submission = { fingerprint, id: crypto.randomUUID() };
				}
				data.set('requestId', this.submission.id);
				status.hidden = true;
				button.disabled = true;
				button.setAttribute('aria-busy', 'true');
				label.textContent = messages.sending;
				let timeout: ReturnType<typeof setTimeout> | undefined;
				try {
					const result = await Promise.race([
						actions.contact(data),
						new Promise<never>((_, reject) => {
							timeout = setTimeout(() => reject(new Error('timeout')), 20000);
						})
					]);
					if (!this.isConnected) return;
					if (result.error) {
						if (isInputError(result.error)) {
							const serverErrors = mapServerInputErrors(
								result.error,
								values,
								messages
							);
							if (Object.keys(serverErrors).length > 0) {
								for (const field of FIELD_ORDER) {
									setFieldError(field, serverErrors[field] ?? '');
								}
								showFileError(serverErrors.attachments ?? '');
								status.hidden = true;
								focusFirstInvalid(serverErrors);
								return;
							}
							showStatus(messages.validationGeneric, { error: true });
							return;
						}
						if (result.error.code === 'TOO_MANY_REQUESTS') {
							showStatus(messages.rateLimit, { error: true });
							return;
						}
						showStatus(messages.deliveryPrefix, {
							error: true,
							whatsappLink: true
						});
						return;
					}
					if (result.data.delivered) {
						form.reset();
						this.submission = undefined;
						showStatus(messages.delivered);
					} else {
						showStatus(messages.validated);
					}
				} catch {
					if (!this.isConnected) return;
					showStatus(messages.deliveryPrefix, {
						error: true,
						whatsappLink: true
					});
				} finally {
					clearTimeout(timeout);
					button.disabled = false;
					button.removeAttribute('aria-busy');
					label.textContent = originalLabel;
				}
			},
			{ signal: this.lifecycle.signal }
		);
	}
	disconnectedCallback() {
		this.lifecycle?.abort();
	}
}
if (!customElements.get('laguntza-contact'))
	customElements.define('laguntza-contact', LaguntzaContact);
