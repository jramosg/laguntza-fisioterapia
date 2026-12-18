import { actions } from 'astro:actions';
import {
	DEFAULT_VOUCHER_TIER,
	VOUCHER_CONTENT,
	type VoucherLang,
	type VoucherTierId
} from '@config/voucher';
import { buildVoucherWhatsAppUrl, getVoucherTier } from '@lib/voucher';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class LaguntzaVoucher extends HTMLElement {
	private lifecycle?: AbortController;
	private submission?: { fingerprint: string; id: string };

	connectedCallback() {
		this.lifecycle?.abort();
		this.lifecycle = new AbortController();
		const { signal } = this.lifecycle;

		const lang: VoucherLang = this.dataset.lang === 'eu' ? 'eu' : 'es';
		const whatsappBase =
			this.dataset.whatsappBase || 'https://wa.me/34688734113';
		const content = VOUCHER_CONTENT[lang];

		const form = this.querySelector<HTMLFormElement>('#voucherRequestForm');
		const button = this.querySelector<HTMLButtonElement>('button[type=submit]');
		const submitLabel = this.querySelector<HTMLElement>('[data-submit-label]');
		const status = this.querySelector<HTMLElement>('.form-status');
		const tierInput =
			this.querySelector<HTMLInputElement>('input[name="tier"]');
		const heroWhatsApp = this.querySelector<HTMLAnchorElement>(
			'[data-hero-whatsapp]'
		);
		const previewTitle = this.querySelector<HTMLElement>('[data-preview-tier]');
		const previewRecipientRow = this.querySelector<HTMLElement>(
			'[data-preview-recipient-row]'
		);
		const previewRecipient = this.querySelector<HTMLElement>(
			'[data-preview-recipient]'
		);
		const previewDedication = this.querySelector<HTMLElement>(
			'[data-preview-dedication]'
		);
		const selectedBadge = this.querySelector<HTMLElement>(
			'[data-selected-tier-label]'
		);
		const tierCards = Array.from(
			this.querySelectorAll<HTMLElement>('[data-tier-card]')
		);
		const tierButtons = Array.from(
			this.querySelectorAll<HTMLButtonElement>('[data-tier-select]')
		);

		if (!form || !button || !submitLabel || !status || !tierInput) return;

		const originalLabel = submitLabel.textContent || content.form.submitLabel;

		const nameInput = form.querySelector<HTMLInputElement>('#voucher-name');
		const emailInput = form.querySelector<HTMLInputElement>('#voucher-email');
		const recipientInput =
			form.querySelector<HTMLInputElement>('#voucher-recipient');
		const dedicationInput = form.querySelector<HTMLTextAreaElement>(
			'#voucher-dedication'
		);
		const privacyInput =
			form.querySelector<HTMLInputElement>('#voucher-privacy');

		const selectTier = (tierId: VoucherTierId) => {
			const tier = getVoucherTier(lang, tierId);
			tierInput.value = tier.id;

			tierCards.forEach(card => {
				const isSelected = card.dataset.tierCard === tier.id;
				card.classList.toggle('is-selected', isSelected);
			});
			tierButtons.forEach(btn => {
				const isSelected = btn.dataset.tierSelect === tier.id;
				btn.setAttribute('aria-pressed', String(isSelected));
			});

			if (previewTitle) previewTitle.textContent = tier.label;
			if (selectedBadge)
				selectedBadge.textContent = `${tier.label} · ${tier.meta}`;
			if (heroWhatsApp) {
				heroWhatsApp.href = buildVoucherWhatsAppUrl(
					whatsappBase,
					lang,
					tier.id
				);
			}
		};

		tierButtons.forEach(btn => {
			btn.addEventListener(
				'click',
				() => {
					const nextTier = btn.dataset.tierSelect as VoucherTierId | undefined;
					if (nextTier) selectTier(nextTier);
				},
				{ signal }
			);
		});

		const syncPreviewText = () => {
			const recipient = recipientInput?.value.trim() || '';
			if (previewRecipient && previewRecipientRow) {
				previewRecipient.textContent = recipient;
				previewRecipientRow.hidden = !recipient;
			}
			const dedication = dedicationInput?.value.trim() || '';
			if (previewDedication) {
				previewDedication.textContent = dedication ? `“${dedication}”` : '';
				previewDedication.hidden = !dedication;
			}
		};

		recipientInput?.addEventListener('input', syncPreviewText, { signal });
		dedicationInput?.addEventListener('input', syncPreviewText, { signal });

		const setFieldError = (
			fieldName: string,
			inputEl: HTMLInputElement | HTMLTextAreaElement | null,
			message = ''
		) => {
			const errorEl = form.querySelector<HTMLElement>(
				`[data-error-for="${fieldName}"]`
			);
			if (errorEl) {
				errorEl.textContent = message;
				errorEl.hidden = !message;
			}
			if (inputEl) {
				if (message) inputEl.setAttribute('aria-invalid', 'true');
				else inputEl.removeAttribute('aria-invalid');
			}
		};

		const clearAllErrors = () => {
			setFieldError('name', nameInput);
			setFieldError('email', emailInput);
			setFieldError('recipientName', recipientInput);
			setFieldError('privacyAcknowledged', privacyInput);
		};

		nameInput?.addEventListener(
			'input',
			() => setFieldError('name', nameInput),
			{ signal }
		);
		emailInput?.addEventListener(
			'input',
			() => setFieldError('email', emailInput),
			{ signal }
		);
		recipientInput?.addEventListener(
			'input',
			() => setFieldError('recipientName', recipientInput),
			{ signal }
		);
		privacyInput?.addEventListener(
			'change',
			() => setFieldError('privacyAcknowledged', privacyInput),
			{ signal }
		);

		const validate = () => {
			clearAllErrors();
			let firstInvalid: HTMLElement | null = null;

			if (!nameInput?.value.trim()) {
				setFieldError('name', nameInput, content.form.errors.nameRequired);
				firstInvalid ??= nameInput;
			}
			const emailValue = emailInput?.value.trim() || '';
			if (!emailValue || !EMAIL_RE.test(emailValue)) {
				setFieldError('email', emailInput, content.form.errors.emailInvalid);
				firstInvalid ??= emailInput;
			}
			if (!recipientInput?.value.trim()) {
				setFieldError(
					'recipientName',
					recipientInput,
					content.form.errors.recipientRequired
				);
				firstInvalid ??= recipientInput;
			}
			if (!privacyInput?.checked) {
				setFieldError(
					'privacyAcknowledged',
					privacyInput,
					content.form.errors.privacyRequired
				);
				firstInvalid ??= privacyInput;
			}

			if (firstInvalid) {
				firstInvalid.focus();
				return false;
			}
			return true;
		};

		const showStatus = (message: string, error = false) => {
			status.textContent = message;
			status.hidden = false;
			status.toggleAttribute('data-error', error);
			status.focus();
		};

		form.addEventListener(
			'reset',
			() => {
				const activeTier =
					(tierInput.value as VoucherTierId) || DEFAULT_VOUCHER_TIER;
				queueMicrotask(() => {
					selectTier(activeTier);
					syncPreviewText();
					clearAllErrors();
				});
			},
			{ signal }
		);

		form.addEventListener(
			'submit',
			async event => {
				event.preventDefault();
				if (button.disabled) return;
				if (!validate()) return;

				const data = new FormData(form);
				const fingerprint = JSON.stringify([
					data.get('lang'),
					data.get('tier'),
					data.get('name'),
					data.get('email'),
					data.get('phone'),
					data.get('recipientName'),
					data.get('dedication')
				]);
				if (this.submission?.fingerprint !== fingerprint) {
					this.submission = { fingerprint, id: crypto.randomUUID() };
				}
				data.set('requestId', this.submission.id);

				status.hidden = true;
				button.disabled = true;
				button.setAttribute('aria-busy', 'true');
				submitLabel.textContent = content.form.submittingLabel;

				let timeout: ReturnType<typeof setTimeout> | undefined;
				try {
					const result = await Promise.race([
						actions.voucherRequest(data),
						new Promise<never>((_, reject) => {
							timeout = setTimeout(() => reject(new Error('timeout')), 20000);
						})
					]);
					if (!this.isConnected) return;
					if (result.error) {
						throw new Error(
							result.error.code === 'TOO_MANY_REQUESTS'
								? 'rate-limit'
								: 'server'
						);
					}
					if (result.data.delivered) {
						form.reset();
						this.submission = undefined;
						showStatus(
							`${content.form.status.deliveredTitle} ${content.form.status.deliveredBody} (${content.form.status.referenceLabel}: ${result.data.reference})`
						);
					} else {
						showStatus(
							`${content.form.status.dryRunBody} (${content.form.status.referenceLabel}: ${result.data.reference})`
						);
					}
				} catch (error) {
					if (!this.isConnected) return;
					showStatus(
						error instanceof Error && error.message === 'rate-limit'
							? content.form.errors.rateLimit
							: content.form.errors.server,
						true
					);
				} finally {
					clearTimeout(timeout);
					button.disabled = false;
					button.removeAttribute('aria-busy');
					submitLabel.textContent = originalLabel;
				}
			},
			{ signal }
		);

		selectTier((tierInput.value as VoucherTierId) || DEFAULT_VOUCHER_TIER);
		syncPreviewText();
	}

	disconnectedCallback() {
		this.lifecycle?.abort();
	}
}

if (!customElements.get('laguntza-voucher')) {
	customElements.define('laguntza-voucher', LaguntzaVoucher);
}
