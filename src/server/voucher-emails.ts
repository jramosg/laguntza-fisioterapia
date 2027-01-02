import { VOUCHER_VALIDITY_MONTHS } from '../config/voucher.ts';
import { getVoucherTier } from '../lib/voucher.ts';
import type { VoucherRequestInput } from './voucher-schema.ts';
import type { EmailTemplate } from './contact-emails.ts';

type Language = VoucherRequestInput['lang'];

const website = 'https://laguntzafisioterapia.com';
const font = 'font-family:Inter,Arial,Helvetica,sans-serif;';

const copy = {
	es: {
		clinicSubjectPrefix: 'Nueva solicitud de bono regalo',
		buyerSubjectPrefix: 'Tu bono regalo · Laguntza Fisioterapia',
		clinicPreheader:
			'Ha llegado una nueva solicitud de bono regalo desde la web.',
		clinicEyebrow: 'BONO REGALO / CASTELLANO',
		clinicTitle: 'Nueva solicitud<br />de bono regalo.',
		clinicIntro:
			'Una persona ha solicitado un bono regalo desde la web. Confirma el pago antes de activar la referencia.',
		buyerPreheader:
			'Resumen imprimible de tu bono regalo y cómo completar el pago.',
		buyerEyebrow: 'BONO REGALO · LAGUNTZA FISIOTERAPIA',
		buyerTitle: 'Tu bono regalo<br />está en marcha.',
		buyerIntro:
			'Hemos recibido tu solicitud. Aquí tienes el resumen imprimible del bono y los pasos para confirmar el pago y activarlo.',
		reference: 'REFERENCIA',
		packageLabel: 'PAQUETE',
		validityLabel: 'VALIDEZ',
		validityValue: `${VOUCHER_VALIDITY_MONTHS} meses desde la activación`,
		buyerName: 'SOLICITANTE',
		buyerEmail: 'EMAIL',
		buyerPhone: 'TELÉFONO',
		noPhone: 'No indicado',
		recipient: 'PERSONA DESTINATARIA',
		dedication: 'DEDICATORIA',
		noDedication: 'Sin dedicatoria',
		reply: 'Responder al solicitante',
		replyHelp: 'También puedes responder directamente a este correo.',
		privateNotice:
			'Mensaje para uso interno. Confirma el pago recibido antes de activar el bono.',
		cardBadge: 'BONO REGALO',
		cardFor: 'Para',
		cardValidity: `Válido ${VOUCHER_VALIDITY_MONTHS} meses`,
		cardFooter: 'Laguntza Fisioterapia · Zubitxo Plaza 3, Urnieta',
		paymentTitle: 'Cómo completar el pago y activar el bono',
		paymentIntro:
			'Puedes abonar tu bono cómodamente mediante Bizum (688 734 113), transferencia bancaria o directamente en consulta indicando tu referencia.',
		paymentSteps: [
			'Indica tu código de referencia al realizar el Bizum o transferencia, o escríbenos por WhatsApp si prefieres recogerlo en consulta.',
			'En cuanto confirmemos el pago, activaremos el bono y podrás imprimir esta tarjeta o pasar a recogerla en mano en Urnieta.',
			'La persona destinataria dispondrá de 12 meses para reservar sus citas llamando o escribiendo por WhatsApp con la referencia.'
		],
		whatsappButton: 'Coordinar por WhatsApp · 688 734 113',
		call: 'O llama a la consulta',
		address: 'Zubitxo Plaza, 3 · Bajo 2',
		directions: 'Cómo llegar',
		web: 'Visitar la web',
		privacy: 'Privacidad'
	},
	eu: {
		clinicSubjectPrefix: 'Opari-bono eskaera berria',
		buyerSubjectPrefix: 'Zure opari-bonoa · Laguntza Fisioterapia',
		clinicPreheader: 'Webgunetik opari-bono eskaera berri bat iritsi da.',
		clinicEyebrow: 'OPARI-BONOA / EUSKARA',
		clinicTitle: 'Opari-bono<br />eskaera berria.',
		clinicIntro:
			'Pertsona batek opari-bono bat eskatu du webgunetik. Baieztatu ordainketa erreferentzia aktibatu aurretik.',
		buyerPreheader:
			'Zure opari-bonoaren laburpen inprimagarria eta ordainketa egiteko urratsak.',
		buyerEyebrow: 'OPARI-BONOA · LAGUNTZA FISIOTERAPIA',
		buyerTitle: 'Zure opari-bonoa<br />martxan dago.',
		buyerIntro:
			'Zure eskaera jaso dugu. Hemen duzu bonoaren laburpen inprimagarria eta ordainketa baieztatu eta aktibatzeko urratsak.',
		reference: 'ERREFERENTZIA',
		packageLabel: 'PAKETEA',
		validityLabel: 'BALIOA',
		validityValue: `${VOUCHER_VALIDITY_MONTHS} hilabete aktibaziotik aurrera`,
		buyerName: 'ESKATZAILEA',
		buyerEmail: 'EMAILA',
		buyerPhone: 'TELEFONOA',
		noPhone: 'Ez da zehaztu',
		recipient: 'HARTZAILEA',
		dedication: 'ESKAINTZA',
		noDedication: 'Eskaintzarik gabe',
		reply: 'Eskatzaileari erantzun',
		replyHelp: 'Email honi zuzenean erantzunez ere jar zaitezke harremanetan.',
		privateNotice:
			'Barne erabilerarako mezua. Baieztatu ordainketa bonoa aktibatu aurretik.',
		cardBadge: 'OPARI-BONOA',
		cardFor: 'Norentzat',
		cardValidity: `${VOUCHER_VALIDITY_MONTHS} hilabetez baliozkoa`,
		cardFooter: 'Laguntza Fisioterapia · Zubitxo Plaza 3, Urnieta',
		paymentTitle: 'Nola ordaindu eta aktibatu opari-bonoa',
		paymentIntro:
			'Zure opari-bonoa eroso ordain dezakezu Bizum bidez (688 734 113), banku-transferentziaz edo kontsultan bertan, zure erreferentzia adierazita.',
		paymentSteps: [
			'Adierazi zure erreferentzia-kodea Bizum edo transferentzia egitean, edo idatzi WhatsApp bidez kontsultan jaso nahi baduzu.',
			'Ordainketa baieztatu bezain laster, bonoa aktibatuko dugu eta txartel hau inprima dezakezu edo Urnietako kontsultan eskura jaso.',
			'Hartzaileak 12 hilabete izango ditu hitzorduak adosteko, deituz edo WhatsApp bidez idatziz erreferentzia honekin.'
		],
		whatsappButton: 'WhatsApp bidez koordinatu · 688 734 113',
		call: 'Edo deitu kontsultara',
		address: 'Zubitxo Plaza, 3 · 2. etxabea',
		directions: 'Nola iritsi',
		web: 'Webgunea',
		privacy: 'Pribatutasuna'
	}
};

function escapeHtml(value: string) {
	return value.replace(
		/[&<>"']/g,
		char =>
			({
				'&': '&amp;',
				'<': '&lt;',
				'>': '&gt;',
				'"': '&quot;',
				"'": '&#39;'
			})[char]!
	);
}

function paragraph(text: string, style = '') {
	return `<p class="body-copy" style="margin:0;${font}font-size:16px;line-height:27px;color:#53655e;${style}">${text}</p>`;
}

function button(label: string, href: string) {
	return `<table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><td bgcolor="#e8944a" style="border-radius:28px;mso-padding-alt:15px 25px;"><a href="${escapeHtml(href)}" style="display:inline-block;padding:15px 25px;border:1px solid #e8944a;border-radius:28px;${font}font-size:14px;line-height:20px;font-weight:700;color:#22352f;text-decoration:none;text-align:center;">${escapeHtml(label)}</a></td></tr></table>`;
}

function field(label: string, value: string) {
	return `<p class="muted" style="margin:0 0 7px;${font}font-size:10px;line-height:17px;letter-spacing:1.4px;font-weight:700;color:#63746c;">${label}</p><p class="ink" style="margin:0;${font}font-size:15px;line-height:24px;color:#22352f;word-break:break-word;overflow-wrap:anywhere;">${value}</p>`;
}

function frame(
	lang: Language,
	preheader: string,
	title: string,
	content: string
) {
	const c = copy[lang];
	return `<!doctype html>
<html lang="${lang}" dir="ltr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${escapeHtml(title)}</title>
  <style>
    body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
    table,td{mso-table-lspace:0pt;mso-table-rspace:0pt}
    table{border-collapse:collapse}img{border:0;outline:none;text-decoration:none}
    a[x-apple-data-detectors]{color:inherit!important;text-decoration:none!important}
    @media only screen and (max-width:600px){
      .outer-pad{padding:16px 8px!important}.content-pad{padding-left:26px!important;padding-right:26px!important}
      .header-pad{padding:28px 26px 0!important}.hero-title{font-size:36px!important;line-height:39px!important;letter-spacing:-1.3px!important}
      .hero-pad{padding-top:36px!important;padding-bottom:32px!important}.footer-pad{padding:30px 26px!important}
      .location{display:none!important}.data-cell{display:block!important;width:auto!important;padding-right:0!important}
      .secondary-cell{padding-top:20px!important}.body-copy{font-size:16px!important}
    }
    @media (prefers-color-scheme:dark){
      .email-bg{background-color:#101b18!important}.paper{background-color:#1a2a24!important}
      .ink,.hero-title{color:#f3f5ef!important}.body-copy,.muted{color:#bbc9c1!important}
      .rule{border-color:#3d5148!important}.note-panel{background-color:#24382e!important}
      .voucher-card{background-color:#162420!important;border-color:#3d5148!important}
      .teal-link,.eyebrow{color:#9ec9d2!important}
      .logo-plate{background-color:#1a2a24!important}.logo-light{display:none!important}
      .logo-dark{display:block!important;max-height:none!important;overflow:visible!important}
    }
    @media print{
      .email-bg{background-color:#ffffff!important}.outer-pad{padding:0!important}
    }
  </style>
</head>
<body class="email-bg" style="margin:0;padding:0;width:100%;background-color:#edf0eb;${font}">
  <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;mso-hide:all;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" class="email-bg" bgcolor="#edf0eb">
    <tr><td class="outer-pad" align="center" style="padding:40px 16px;">
      <!--[if mso]><table role="presentation" width="640" align="center"><tr><td><![endif]-->
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" class="paper" bgcolor="#ffffff" style="max-width:640px;background-color:#ffffff;">
        <tr><td style="height:4px;line-height:4px;font-size:0;background-color:#458295;"><table role="presentation" width="64" border="0" cellpadding="0" cellspacing="0"><tr><td bgcolor="#e8944a" height="4" style="height:4px;line-height:4px;font-size:0;">&nbsp;</td></tr></table></td></tr>
        <tr><td class="header-pad" style="padding:36px 48px 0;">
          <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr>
            <td align="left"><table role="presentation" border="0" cellpadding="0" cellspacing="0"><tr><td class="logo-plate" bgcolor="#ffffff" style="padding:8px;border-radius:8px;"><a href="${website}/${lang}/" style="text-decoration:none;"><img class="logo-light" src="${website}/email-logo-color.png" width="164" height="39" alt="Laguntza Fisioterapia" style="display:block;width:164px;height:39px;${font}font-size:14px;color:#315f6d;" /><!--[if !mso]><!--><img class="logo-dark" src="${website}/email-logo-white.png" width="164" height="39" alt="Laguntza Fisioterapia" style="display:none;max-height:0;overflow:hidden;width:164px;height:39px;mso-hide:all;${font}font-size:14px;color:#ffffff;" /><!--<![endif]--></a></td></tr></table></td>
            <td class="location muted" align="right" valign="middle" style="${font}font-size:10px;line-height:18px;letter-spacing:1.7px;color:#63746c;">URNIETA<br />GIPUZKOA</td>
          </tr></table>
        </td></tr>
        ${content}
        <tr><td class="footer-pad" bgcolor="#2d5965" style="padding:36px 48px;background-color:#2d5965;">
          <a href="${website}/${lang}/" style="text-decoration:none;"><img src="${website}/email-logo-white.png" width="188" height="45" alt="Laguntza Fisioterapia" style="display:block;width:188px;height:45px;margin-bottom:24px;${font}font-size:15px;color:#ffffff;" /></a>
          <p style="margin:0 0 18px;${font}font-size:13px;line-height:21px;color:#e1ecee;">${c.address}<br />20130 Urnieta · Gipuzkoa</p>
          <p style="margin:0;${font}font-size:12px;line-height:24px;color:#ffffff;"><a href="https://maps.app.goo.gl/ct7ZQvDpocAY3V5ZA" style="color:#ffffff;text-decoration:underline;">${c.directions}</a>&nbsp;&nbsp; · &nbsp;&nbsp;<a href="${website}/${lang}/" style="color:#ffffff;text-decoration:underline;">${c.web}</a>&nbsp;&nbsp; · &nbsp;&nbsp;<a href="${website}/${lang}/privacy/" style="color:#ffffff;text-decoration:underline;">${c.privacy}</a></p>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
      <p class="muted" style="margin:20px 0 0;${font}font-size:11px;line-height:18px;color:#53655e;">© ${new Date().getFullYear()} Laguntza Fisioterapia</p>
    </td></tr>
  </table>
</body>
</html>`;
}

function hero(eyebrow: string, title: string, body: string) {
	return `<tr><td class="content-pad hero-pad" style="padding:42px 48px 36px;">
    <p class="eyebrow" style="margin:0 0 19px;${font}font-size:10px;line-height:17px;letter-spacing:1.8px;font-weight:700;color:#3a7180;">${eyebrow}</p>
    <h1 class="hero-title" style="margin:0 0 23px;${font}font-size:44px;line-height:47px;letter-spacing:-1.8px;font-weight:700;color:#22352f;">${title}</h1>
    ${paragraph(body)}
  </td></tr>`;
}

function plainFooter(lang: Language) {
	return `Laguntza Fisioterapia\n${copy[lang].address}\n20130 Urnieta · Gipuzkoa\n943 036 070 · 688 734 113\n${website}/${lang}/\n${copy[lang].privacy}: ${website}/${lang}/privacy/`;
}

export function generateVoucherReference(requestId: string): string {
	const clean = requestId.replace(/[^a-f0-9]/gi, '').toUpperCase();
	const partA = (clean.slice(0, 4) || '0000').padEnd(4, '0');
	const partB = (clean.slice(-4) || '0000').padEnd(4, '0');
	return `LAG-${partA}-${partB}`;
}

export function voucherEmailSubjects(lang: Language, reference: string) {
	const c = copy[lang];
	return {
		clinic: `${c.clinicSubjectPrefix} (${reference}) · Laguntza Fisioterapia`,
		buyer: `${c.buyerSubjectPrefix} (${reference})`
	};
}

export function renderVoucherClinicEmail(
	input: VoucherRequestInput,
	reference: string
): EmailTemplate {
	const c = copy[input.lang];
	const tier = getVoucherTier(input.lang, input.tier);
	const mailto = `mailto:${encodeURIComponent(input.email)}`;
	const dedicationHtml = input.dedication
		? escapeHtml(input.dedication).replace(/\r\n|\r|\n/g, '<br />')
		: c.noDedication;

	const content = `${hero(c.clinicEyebrow, c.clinicTitle, c.clinicIntro)}
    <tr><td class="content-pad" style="padding:0 48px 30px;">
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr>
        <td class="data-cell" width="50%" valign="top" style="border-top:1px solid #dde5de;padding:23px 20px 0 0;">${field(c.reference, `<strong>${escapeHtml(reference)}</strong>`)}</td>
        <td class="data-cell secondary-cell" width="50%" valign="top" style="border-top:1px solid #dde5de;padding-top:23px;">${field(c.packageLabel, `${escapeHtml(tier.label)} (${escapeHtml(tier.meta)})`)}</td>
      </tr></table>
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr>
        <td class="data-cell" width="50%" valign="top" style="padding:23px 20px 0 0;">${field(c.buyerName, escapeHtml(input.name))}</td>
        <td class="data-cell secondary-cell" width="50%" valign="top" style="padding-top:23px;">${field(c.recipient, escapeHtml(input.recipientName))}</td>
      </tr></table>
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr>
        <td class="data-cell" width="65%" valign="top" style="padding:23px 20px 0 0;">${field(c.buyerEmail, `<a class="teal-link" href="${escapeHtml(mailto)}" style="color:#315f6d;text-decoration:underline;word-break:break-word;overflow-wrap:anywhere;">${escapeHtml(input.email)}</a>`)}</td>
        <td class="data-cell secondary-cell" width="35%" valign="top" style="padding-top:23px;">${field(c.buyerPhone, escapeHtml(input.phone || c.noPhone))}</td>
      </tr></table>
    </td></tr>
    <tr><td class="content-pad" style="padding:0 48px 28px;">
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr><td class="note-panel" bgcolor="#f1f5f1" style="padding:23px 24px;background-color:#f1f5f1;border-radius:12px;">${field(c.dedication, dedicationHtml)}</td></tr></table>
    </td></tr>
    <tr><td class="content-pad" style="padding:0 48px 28px;">${button(c.reply, mailto)}${paragraph(c.replyHelp, 'margin-top:15px;font-size:12px;line-height:20px;')}</td></tr>
    <tr><td class="content-pad" style="padding:0 48px 30px;">${paragraph(c.privateNotice, 'font-size:12px;line-height:20px;')}</td></tr>`;

	const subjects = voucherEmailSubjects(input.lang, reference);
	return {
		html: frame(input.lang, c.clinicPreheader, subjects.clinic, content),
		text: `${subjects.clinic}\n\n${c.reference}: ${reference}\n${c.packageLabel}: ${tier.label} (${tier.meta})\n${c.validityLabel}: ${c.validityValue}\n${c.buyerName}: ${input.name}\n${c.buyerEmail}: ${input.email}\n${c.buyerPhone}: ${input.phone || c.noPhone}\n${c.recipient}: ${input.recipientName}\n\n${c.dedication}\n${input.dedication || c.noDedication}\n\n${c.replyHelp}\n\n${c.privateNotice}\n\n${plainFooter(input.lang)}`
	};
}

export function renderVoucherBuyerEmail(
	input: VoucherRequestInput,
	reference: string
): EmailTemplate {
	const c = copy[input.lang];
	const tier = getVoucherTier(input.lang, input.tier);
	const subjects = voucherEmailSubjects(input.lang, reference);
	const whatsappHref = `https://wa.me/34688734113?text=${encodeURIComponent(
		input.lang === 'eu'
			? `Kaixo Jokin, ${reference} erreferentziako opari-bonoa (${tier.label.toLowerCase()}) eskatu dut.`
			: `Hola Jokin, he solicitado el bono regalo con referencia ${reference} (${tier.label.toLowerCase()}).`
	)}`;

	const dedicationRow = input.dedication
		? `<p class="body-copy" style="margin:18px 0 0;padding-top:16px;border-top:1px dashed #cfd7d0;${font}font-size:14px;line-height:23px;font-style:italic;color:#53655e;">“${escapeHtml(input.dedication).replace(/\r\n|\r|\n/g, '<br />')}”</p>`
		: '';

	const stepsHtml = c.paymentSteps
		.map(
			(step, idx) =>
				`<tr><td valign="top" width="28" style="padding:0 0 12px;${font}font-size:12px;line-height:22px;font-weight:700;color:#37697a;">0${idx + 1}</td><td valign="top" style="padding:0 0 12px;${font}font-size:14px;line-height:22px;color:#53655e;">${escapeHtml(step)}</td></tr>`
		)
		.join('');

	const content = `${hero(c.buyerEyebrow, c.buyerTitle, c.buyerIntro)}
    <tr><td class="content-pad" style="padding:0 48px 34px;">
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" class="voucher-card" bgcolor="#fbfbf8" style="background-color:#fbfbf8;border:2px solid #37697a;border-radius:16px;">
        <tr><td style="padding:28px 30px;">
          <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr>
            <td align="left" style="${font}font-size:11px;line-height:18px;letter-spacing:1.6px;font-weight:700;color:#37697a;text-transform:uppercase;">LAGUNTZA FISIOTERAPIA</td>
            <td align="right" style="${font}font-size:11px;line-height:18px;letter-spacing:1.2px;font-weight:600;color:#63746c;">${c.cardBadge}</td>
          </tr></table>
          <p class="ink" style="margin:26px 0 6px;${font}font-size:32px;line-height:36px;letter-spacing:-1px;font-weight:700;color:#22352f;">${escapeHtml(tier.label)}</p>
          <p class="muted" style="margin:0 0 22px;${font}font-size:14px;line-height:22px;color:#63746c;">${escapeHtml(tier.desc)} · ${c.cardValidity}</p>
          <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0"><tr>
            <td class="data-cell" width="60%" valign="top" style="padding-right:16px;">${field(c.cardFor.toUpperCase(), escapeHtml(input.recipientName))}</td>
            <td class="data-cell secondary-cell" width="40%" valign="top">${field(c.reference, `<strong>${escapeHtml(reference)}</strong>`)}</td>
          </tr></table>
          ${dedicationRow}
          <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" style="margin-top:24px;"><tr>
            <td class="rule muted" style="border-top:1px solid #dde5de;padding-top:16px;${font}font-size:12px;line-height:20px;color:#63746c;">${c.cardFooter}</td>
          </tr></table>
        </td></tr>
      </table>
    </td></tr>
    <tr><td class="content-pad" style="padding:0 48px 32px;">
      <h2 class="ink" style="margin:0 0 10px;${font}font-size:17px;line-height:25px;font-weight:700;color:#22352f;">${c.paymentTitle}</h2>
      ${paragraph(c.paymentIntro, 'margin-bottom:20px;font-size:14px;line-height:23px;')}
      <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">${stepsHtml}</table>
    </td></tr>
    <tr><td class="content-pad" style="padding:0 48px 36px;">
      ${button(c.whatsappButton, whatsappHref)}
      <p class="muted" style="margin:18px 0 0;${font}font-size:13px;line-height:22px;color:#63746c;">${c.call}</p>
      <p style="margin:0;${font}font-size:13px;line-height:22px;"><a class="teal-link" href="tel:+34943036070" style="display:inline-block;padding:11px 0;color:#315f6d;text-decoration:underline;white-space:nowrap;">943 036 070</a>&nbsp;&nbsp; · &nbsp;&nbsp;<a class="teal-link" href="tel:+34688734113" style="display:inline-block;padding:11px 0;color:#315f6d;text-decoration:underline;white-space:nowrap;">688 734 113</a></p>
    </td></tr>`;

	const dedicationPlain = input.dedication
		? `\n${c.dedication}: ${input.dedication}`
		: '';
	const stepsPlain = c.paymentSteps
		.map((step, idx) => `0${idx + 1}. ${step}`)
		.join('\n');

	return {
		html: frame(input.lang, c.buyerPreheader, subjects.buyer, content),
		text: `${c.buyerTitle.replace('<br />', ' ')}\n\n${c.buyerIntro}\n\n---\n${c.cardBadge} · LAGUNTZA FISIOTERAPIA\n${c.packageLabel}: ${tier.label} (${tier.desc})\n${c.validityLabel}: ${c.validityValue}\n${c.cardFor}: ${input.recipientName}\n${c.reference}: ${reference}${dedicationPlain}\n${c.cardFooter}\n---\n\n${c.paymentTitle}\n${c.paymentIntro}\n\n${stepsPlain}\n\nWhatsApp: ${whatsappHref}\n${c.call}: 943 036 070 · 688 734 113\n\n${plainFooter(input.lang)}`
	};
}
