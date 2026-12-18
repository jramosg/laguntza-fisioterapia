import { actions, isInputError } from 'astro:actions';
import {
	isAllowedAttachment,
	maxAttachments,
	maxAttachmentSize,
	maxTotalAttachmentSize
} from '@lib/contact';

export const DRAFT_STORAGE_KEY = 'laguntza-contact-draft';

export type ContactFieldName =
	'name' | 'email' | 'phone' | 'message' | 'privacyAcknowledged';

export type ContactDraft = {
	name: string;
	email: string;
	phone: string;
	message: string;
	attendanceCertificate: boolean;
};

export type RecoveryLink = {
	label: string;
	href: string;
	external?: boolean;
};

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function attachmentLimitError(eu: boolean) {
	return eu
		? 'Erantsi gehienez 3 JPG, PNG, PDF, DOC, DOCX edo TXT fitxategi: 10 MiB gehienez bakoitzeko eta 15 MiB guztira. Egiaztatu fitxategien formatua ere.'
		: 'Adjunta hasta 3 archivos JPG, PNG, PDF, DOC, DOCX o TXT: 10 MiB por archivo y 15 MiB en total. Comprueba también el formato de los archivos.';
}

export function getRecoveryActions(eu: boolean): {
	retryLabel: string;
	links: RecoveryLink[];
} {
	return {
		retryLabel: eu ? 'Bidalketa berriro saiatu' : 'Reintentar envío',
		links: [
			{
				label: 'WhatsApp · 688 734 113',
				href: 'https://wa.me/34688734113',
				external: true
			},
			{
				label: `${eu ? 'Deitu' : 'Llamar'} · 943 036 070`,
				href: 'tel:+34943036070'
			},
			{
				label: `${eu ? 'Mugikorra' : 'Móvil'} · 688 734 113`,
				href: 'tel:+34688734113'
			}
		]
	};
}

export function fieldErrorMessage(
	field: ContactFieldName,
	eu: boolean,
	reason: 'required' | 'invalid' | 'tooLong' = 'invalid'
) {
	const messages: Record<
		ContactFieldName,
		Record<'required' | 'invalid' | 'tooLong', { eu: string; es: string }>
	> = {
		name: {
			required: {
				eu: 'Idatzi zure izena harremanetan jarri ahal izateko.',
				es: 'Introduce tu nombre para poder dirigirnos a ti.'
			},
			invalid: {
				eu: 'Idatzi baliozko izen bat.',
				es: 'Introduce un nombre válido.'
			},
			tooLong: {
				eu: 'Izenak gehienez 120 karaktere izan ditzake.',
				es: 'El nombre puede tener como máximo 120 caracteres.'
			}
		},
		email: {
			required: {
				eu: 'Idatzi zure emaila erantzun ahal izateko.',
				es: 'Introduce tu email para poder responderte.'
			},
			invalid: {
				eu: 'Idatzi baliozko email bat erantzun ahal izateko.',
				es: 'Introduce un email válido para poder responderte.'
			},
			tooLong: {
				eu: 'Emailak gehienez 254 karaktere izan ditzake.',
				es: 'El email puede tener como máximo 254 caracteres.'
			}
		},
		phone: {
			required: {
				eu: 'Idatzi baliozko telefono bat.',
				es: 'Introduce un teléfono válido.'
			},
			invalid: {
				eu: 'Idatzi baliozko telefono bat.',
				es: 'Introduce un teléfono válido.'
			},
			tooLong: {
				eu: 'Telefonoak gehienez 32 karaktere izan ditzake.',
				es: 'El teléfono puede tener como máximo 32 caracteres.'
			}
		},
		message: {
			required: {
				eu: 'Kontatu laburki zertan lagun zaitzakedan.',
				es: 'Cuéntame brevemente en qué puedo ayudarte.'
			},
			invalid: {
				eu: 'Kontatu laburki zertan lagun zaitzakedan.',
				es: 'Cuéntame brevemente en qué puedo ayudarte.'
			},
			tooLong: {
				eu: 'Mezuak gehienez 6.000 karaktere izan ditzake.',
				es: 'El mensaje puede tener como máximo 6.000 caracteres.'
			}
		},
		privacyAcknowledged: {
			required: {
				eu: 'Berretsi pribatutasunari buruzko informazioa jaso duzula jarraitzeko.',
				es: 'Confirma que has recibido la información de privacidad para continuar.'
			},
			invalid: {
				eu: 'Berretsi pribatutasunari buruzko informazioa jaso duzula jarraitzeko.',
				es: 'Confirma que has recibido la información de privacidad para continuar.'
			},
			tooLong: {
				eu: 'Berretsi pribatutasunari buruzko informazioa jaso duzula jarraitzeko.',
				es: 'Confirma que has recibido la información de privacidad para continuar.'
			}
		}
	};
	return messages[field][reason][eu ? 'eu' : 'es'];
}

export function validateContactFields(
	values: {
		name: string;
		email: string;
		phone: string;
		message: string;
		privacyAcknowledged: boolean;
	},
	eu: boolean
): Partial<Record<ContactFieldName, string>> {
	const errors: Partial<Record<ContactFieldName, string>> = {};
	const name = values.name.trim();
	const email = values.email.trim();
	const phone = values.phone.trim();
	const message = values.message.trim();

	if (!name) errors.name = fieldErrorMessage('name', eu, 'required');
	else if (name.length > 120)
		errors.name = fieldErrorMessage('name', eu, 'tooLong');

	if (!email) errors.email = fieldErrorMessage('email', eu, 'required');
	else if (email.length > 254)
		errors.email = fieldErrorMessage('email', eu, 'tooLong');
	else if (!emailPattern.test(email))
		errors.email = fieldErrorMessage('email', eu, 'invalid');

	if (phone.length > 32)
		errors.phone = fieldErrorMessage('phone', eu, 'tooLong');

	if (!message) errors.message = fieldErrorMessage('message', eu, 'required');
	else if (message.length > 6000)
		errors.message = fieldErrorMessage('message', eu, 'tooLong');

	if (!values.privacyAcknowledged) {
		errors.privacyAcknowledged = fieldErrorMessage(
			'privacyAcknowledged',
			eu,
			'required'
		);
	}
	return errors;
}

export function mapServerFieldErrors(
	fields: Record<string, string[] | undefined>,
	eu: boolean
): {
	fieldErrors: Partial<Record<ContactFieldName, string>>;
	attachmentError?: string;
} {
	const fieldErrors: Partial<Record<ContactFieldName, string>> = {};
	const knownFields: ContactFieldName[] = [
		'name',
		'email',
		'phone',
		'message',
		'privacyAcknowledged'
	];
	for (const key of knownFields) {
		const messages = fields[key];
		if (messages?.length) {
			const combined = messages.join(' ').toLowerCase();
			const reason =
				combined.includes('too_big') || combined.includes('max')
					? 'tooLong'
					: combined.includes('required') || combined.includes('too_small')
						? 'required'
						: 'invalid';
			fieldErrors[key] = fieldErrorMessage(key, eu, reason);
		}
	}
	const hasAttachmentError = Object.entries(fields).some(
		([key, messages]) =>
			(key === 'attachments' || key.startsWith('attachments.')) &&
			Boolean(messages?.length)
	);
	return {
		fieldErrors,
		...(hasAttachmentError ? { attachmentError: attachmentLimitError(eu) } : {})
	};
}

export function hasDraftContent(draft: ContactDraft) {
	return Boolean(
		draft.name.trim() ||
		draft.email.trim() ||
		draft.phone.trim() ||
		draft.message.trim() ||
		draft.attendanceCertificate
	);
}

export function loadDraft(storage: StorageLike | null): ContactDraft | null {
	if (!storage) return null;
	try {
		const raw = storage.getItem(DRAFT_STORAGE_KEY);
		if (!raw) return null;
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		if (!parsed || typeof parsed !== 'object') return null;
		const draft: ContactDraft = {
			name: typeof parsed.name === 'string' ? parsed.name : '',
			email: typeof parsed.email === 'string' ? parsed.email : '',
			phone: typeof parsed.phone === 'string' ? parsed.phone : '',
			message: typeof parsed.message === 'string' ? parsed.message : '',
			attendanceCertificate: parsed.attendanceCertificate === true
		};
		return hasDraftContent(draft) ? draft : null;
	} catch {
		return null;
	}
}

export function saveDraft(
	draft: ContactDraft,
	storage: StorageLike | null
): boolean {
	if (!storage) return false;
	try {
		if (!hasDraftContent(draft)) {
			storage.removeItem(DRAFT_STORAGE_KEY);
			return false;
		}
		const payload: ContactDraft = {
			name: draft.name,
			email: draft.email,
			phone: draft.phone,
			message: draft.message,
			attendanceCertificate: Boolean(draft.attendanceCertificate)
		};
		storage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
		return true;
	} catch {
		return false;
	}
}

export function clearDraft(storage: StorageLike | null) {
	if (!storage) return;
	try {
		storage.removeItem(DRAFT_STORAGE_KEY);
	} catch {
		// Ignore unavailable storage (private browsing / restricted context).
	}
}

function getSessionStorage(): StorageLike | null {
	try {
		return window.sessionStorage;
	} catch {
		return null;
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
		const draftStatus = this.querySelector<HTMLElement>('[data-draft-status]');

		const nameInput = form.querySelector<HTMLInputElement>('[name="name"]');
		const emailInput = form.querySelector<HTMLInputElement>('[name="email"]');
		const phoneInput = form.querySelector<HTMLInputElement>('[name="phone"]');
		const messageInput =
			form.querySelector<HTMLTextAreaElement>('[name="message"]');
		const certificateInput = form.querySelector<HTMLInputElement>(
			'[name="attendanceCertificate"]'
		);
		const privacyInput = form.querySelector<HTMLInputElement>(
			'[name="privacyAcknowledged"]'
		);

		const fieldControls: Record<
			ContactFieldName,
			HTMLInputElement | HTMLTextAreaElement | null
		> = {
			name: nameInput,
			email: emailInput,
			phone: phoneInput,
			message: messageInput,
			privacyAcknowledged: privacyInput
		};

		const baseDescribedBy = new Map<ContactFieldName, string>();
		for (const [field, control] of Object.entries(fieldControls) as [
			ContactFieldName,
			HTMLInputElement | HTMLTextAreaElement | null
		][]) {
			if (control) {
				baseDescribedBy.set(
					field,
					control.getAttribute('aria-describedby') || ''
				);
			}
		}

		const setFieldError = (field: ContactFieldName, message = '') => {
			const control = fieldControls[field];
			const errorEl = this.querySelector<HTMLElement>(
				`[data-field-error="${field}"]`
			);
			if (!control || !errorEl) return;
			errorEl.textContent = message;
			errorEl.hidden = !message;
			const base = baseDescribedBy.get(field) || '';
			if (message) {
				control.setAttribute('aria-invalid', 'true');
				const ids = [base, errorEl.id].filter(Boolean).join(' ');
				if (ids) control.setAttribute('aria-describedby', ids);
			} else {
				control.removeAttribute('aria-invalid');
				if (base) control.setAttribute('aria-describedby', base);
				else control.removeAttribute('aria-describedby');
			}
		};

		const clearAllFieldErrors = () => {
			for (const field of Object.keys(fieldControls) as ContactFieldName[]) {
				setFieldError(field);
			}
		};

		const applyFieldErrors = (
			errors: Partial<Record<ContactFieldName, string>>
		) => {
			clearAllFieldErrors();
			let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;
			for (const field of [
				'name',
				'email',
				'phone',
				'message',
				'privacyAcknowledged'
			] as ContactFieldName[]) {
				const message = errors[field];
				if (message) {
					setFieldError(field, message);
					if (!firstInvalid) firstInvalid = fieldControls[field];
				}
			}
			return firstInvalid;
		};

		const updateDraftIndicator = (saved: boolean) => {
			if (!draftStatus) return;
			draftStatus.textContent = saved
				? eu
					? 'Zirriborroa automatikoki gordeta'
					: 'Borrador guardado automáticamente'
				: '';
			draftStatus.hidden = !saved;
		};

		const currentDraft = (): ContactDraft => ({
			name: nameInput?.value ?? '',
			email: emailInput?.value ?? '',
			phone: phoneInput?.value ?? '',
			message: messageInput?.value ?? '',
			attendanceCertificate: Boolean(certificateInput?.checked)
		});

		const persistDraft = () => {
			const saved = saveDraft(currentDraft(), getSessionStorage());
			updateDraftIndicator(saved);
		};

		const restored = loadDraft(getSessionStorage());
		if (restored) {
			if (nameInput && !nameInput.value) nameInput.value = restored.name;
			if (emailInput && !emailInput.value) emailInput.value = restored.email;
			if (phoneInput && !phoneInput.value) phoneInput.value = restored.phone;
			if (messageInput && !messageInput.value)
				messageInput.value = restored.message;
			if (certificateInput && restored.attendanceCertificate)
				certificateInput.checked = true;
			updateDraftIndicator(true);
		}

		for (const [field, control] of Object.entries(fieldControls) as [
			ContactFieldName,
			HTMLInputElement | HTMLTextAreaElement | null
		][]) {
			if (!control) continue;
			const eventName =
				control instanceof HTMLInputElement && control.type === 'checkbox'
					? 'change'
					: 'input';
			control.addEventListener(
				eventName,
				() => {
					setFieldError(field);
					if (field !== 'privacyAcknowledged') persistDraft();
				},
				{ signal }
			);
		}
		certificateInput?.addEventListener('change', persistDraft, { signal });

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
						eu
							? `«${file.name}» fitxategiak 10 MiB baino gehiago ditu. Aukeratu txikiago bat.`
							: `«${file.name}» supera los 10 MiB. Elige un archivo más pequeño.`
					);
					return;
				}
				if (!isAllowedAttachment(file)) {
					showFileError(
						eu
							? `Ezin da «${file.name}» erantsi. Erabili hutsik ez dagoen JPG, PNG, PDF, DOC, DOCX edo TXT fitxategi bat, baliozko izenarekin.`
							: `No se puede adjuntar «${file.name}». Elige un JPG, PNG, PDF, DOC, DOCX o TXT que no esté vacío y tenga un nombre válido.`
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
				showFileError(
					eu
						? 'Gehienez 3 fitxategi erantsi ditzakezu. Kendu bat beste bat gehitzeko.'
						: 'Puedes adjuntar hasta 3 archivos. Quita uno para añadir otro.'
				);
				return;
			}
			if (
				next.reduce((size, file) => size + file.size, 0) >
				maxTotalAttachmentSize
			) {
				showFileError(
					eu
						? 'Fitxategiek ezin dute 15 MiB baino gehiago izan guztira. Kendu bat edo aukeratu txikiagoak.'
						: 'Los archivos superan los 15 MiB en total. Quita alguno o elige archivos más pequeños.'
				);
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

		const showStatusMessage = (message: string, error = false) => {
			const copy = document.createElement('p');
			copy.className = 'status-copy';
			copy.textContent = message;
			status.replaceChildren(copy);
			status.hidden = false;
			status.toggleAttribute('data-error', error);
			status.focus();
		};

		const showRecoveryStatus = (message: string) => {
			const heading = document.createElement('p');
			heading.className = 'status-heading';
			heading.textContent = message;

			const actionsRow = document.createElement('div');
			actionsRow.className = 'status-actions';

			const recovery = getRecoveryActions(eu);
			const retryBtn = document.createElement('button');
			retryBtn.type = 'button';
			retryBtn.className = 'status-action status-action--primary';
			retryBtn.dataset.retrySubmit = '';
			retryBtn.textContent = recovery.retryLabel;
			retryBtn.addEventListener('click', () => form.requestSubmit(), {
				signal
			});
			actionsRow.append(retryBtn);

			for (const item of recovery.links) {
				const link = document.createElement('a');
				link.className = 'status-action';
				link.href = item.href;
				link.textContent = item.label;
				if (item.external) {
					link.target = '_blank';
					link.rel = 'noopener noreferrer';
				}
				actionsRow.append(link);
			}

			status.replaceChildren(heading, actionsRow);
			status.hidden = false;
			status.setAttribute('data-error', '');
			status.focus();
		};

		const showSuccessSummary = (snapshot: {
			name: string;
			email: string;
			phone: string;
			attendanceCertificate: boolean;
			attachmentCount: number;
		}) => {
			const heading = document.createElement('p');
			heading.className = 'status-heading';
			heading.textContent = eu
				? 'Eskerrik asko. Zure mezua bidali da.'
				: 'Gracias. Tu mensaje se ha enviado.';

			const sla = document.createElement('p');
			sla.className = 'status-copy';
			sla.textContent = eu
				? 'Normalean 24 lanordu baino lehen erantzungo dizut.'
				: 'Te responderé habitualmente en menos de 24 h laborables.';

			const summary = document.createElement('dl');
			summary.className = 'status-summary';
			const rows: [string, string][] = [
				[eu ? 'Izena' : 'Nombre', snapshot.name],
				['Email', snapshot.email]
			];
			if (snapshot.phone) {
				rows.push([eu ? 'Telefonoa' : 'Teléfono', snapshot.phone]);
			}
			rows.push([
				eu ? 'Bertaratze-ziurtagiria' : 'Justificante de asistencia',
				snapshot.attendanceCertificate
					? eu
						? 'Bai, eskatuta'
						: 'Sí, solicitado'
					: eu
						? 'Ez da eskatu'
						: 'No solicitado'
			]);
			if (snapshot.attachmentCount > 0) {
				rows.push([
					eu ? 'Dokumentuak' : 'Documentos',
					eu
						? `${snapshot.attachmentCount} fitxategi`
						: `${snapshot.attachmentCount} ${snapshot.attachmentCount === 1 ? 'archivo' : 'archivos'}`
				]);
			}
			for (const [term, value] of rows) {
				const dt = document.createElement('dt');
				dt.textContent = term;
				const dd = document.createElement('dd');
				dd.textContent = value;
				summary.append(dt, dd);
			}

			status.replaceChildren(heading, sla, summary);
			status.hidden = false;
			status.removeAttribute('data-error');
			status.focus();
		};

		form.addEventListener(
			'submit',
			async event => {
				event.preventDefault();
				if (button.disabled) return;
				const validationErrors = validateContactFields(
					{
						name: nameInput?.value ?? '',
						email: emailInput?.value ?? '',
						phone: phoneInput?.value ?? '',
						message: messageInput?.value ?? '',
						privacyAcknowledged: Boolean(privacyInput?.checked)
					},
					eu
				);
				const firstInvalid = applyFieldErrors(validationErrors);
				if (firstInvalid) {
					status.hidden = true;
					firstInvalid.focus();
					return;
				}
				const data = new FormData(form);
				const files = [...this.selectedFiles];
				if (
					files.length > maxAttachments ||
					files.reduce((total, file) => total + file.size, 0) >
						maxTotalAttachmentSize ||
					files.some(file => !isAllowedAttachment(file))
				) {
					showFileError(attachmentLimitError(eu));
					status.hidden = true;
					picker?.focus();
					return;
				}
				data.delete('attachments');
				files.forEach(file => data.append('attachments', file));
				const attendanceCertificate = Boolean(certificateInput?.checked);
				const fingerprint = JSON.stringify([
					data.get('name'),
					data.get('email'),
					data.get('phone'),
					data.get('message'),
					attendanceCertificate,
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
				label.textContent = eu ? 'Bidaltzen…' : 'Enviando…';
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
							const mapped = mapServerFieldErrors(result.error.fields, eu);
							const firstServerInvalid = applyFieldErrors(mapped.fieldErrors);
							if (mapped.attachmentError) {
								showFileError(mapped.attachmentError);
							}
							if (firstServerInvalid) {
								firstServerInvalid.focus();
							} else if (mapped.attachmentError) {
								picker?.focus();
							} else {
								showRecoveryStatus(
									eu
										? 'Egiaztatu inprimakiko datuak eta saiatu berriro.'
										: 'Revisa los datos del formulario e inténtalo de nuevo.'
								);
							}
							return;
						}
						throw new Error(
							result.error.code === 'TOO_MANY_REQUESTS'
								? 'rate-limit'
								: 'server'
						);
					}
					if (result.data.delivered) {
						const snapshot = {
							name: (nameInput?.value ?? '').trim(),
							email: (emailInput?.value ?? '').trim(),
							phone: (phoneInput?.value ?? '').trim(),
							attendanceCertificate,
							attachmentCount: files.length
						};
						clearDraft(getSessionStorage());
						updateDraftIndicator(false);
						form.reset();
						this.submission = undefined;
						showSuccessSummary(snapshot);
					} else {
						showStatusMessage(
							eu
								? 'Formularioa baliozkotu da. Proba-ingurune honetan ez da emailik bidaltzen.'
								: 'Formulario validado. En este entorno de prueba no se envían correos.'
						);
					}
				} catch (error) {
					if (!this.isConnected) return;
					showRecoveryStatus(
						error instanceof Error && error.message === 'rate-limit'
							? eu
								? 'Eskaera gehiegi bidali dituzu. Zure zirriborroa hemen gordeta dago; saiatu minutu batzuk barru edo jarri harremanetan zuzenean.'
								: 'Has enviado varias solicitudes. Tu borrador sigue guardado aquí; inténtalo en unos minutos o contáctame directamente.'
							: eu
								? 'Ezin izan da bidalketa baieztatu. Zure zirriborroa hemen gordeta dago.'
								: 'No se ha podido confirmar el envío. Tu borrador sigue guardado aquí.'
					);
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
