export const VOUCHER_TIER_IDS = [
	'1-session',
	'3-sessions',
	'5-sessions'
] as const;

export type VoucherTierId = (typeof VOUCHER_TIER_IDS)[number];
export type VoucherLang = 'es' | 'eu';

export const DEFAULT_VOUCHER_TIER: VoucherTierId = '3-sessions';
export const VOUCHER_VALIDITY_MONTHS = 12;

export type VoucherTier = {
	id: VoucherTierId;
	index: string;
	sessions: 1 | 3 | 5;
	label: string;
	badge?: string;
	recommended?: boolean;
	desc: string;
	meta: string;
	whatsappLabel: string;
};

export type VoucherRedemptionStep = {
	number: string;
	title: string;
	desc: string;
};

export type VoucherLocaleContent = {
	seo: {
		title: string;
		description: string;
		breadcrumb: string;
	};
	hero: {
		eyebrow: string;
		titleLine1: string;
		titleLine2: string;
		desc: string;
		whatsappCta: string;
	};
	tiersAriaLabel: string;
	tiers: readonly VoucherTier[];
	preview: {
		clinicLabel: string;
		voucherLabel: string;
		validity: string;
		recipientPrefix: string;
		footerLeft: string;
		footerRight: string;
		paymentNoteLead: string;
		paymentMethods: string;
		paymentNoteTail: string;
	};
	redemption: {
		kicker: string;
		heading: string;
		lead: string;
		steps: readonly VoucherRedemptionStep[];
	};
	form: {
		heading: string;
		selectedLabel: string;
		buyerNameLabel: string;
		buyerNamePlaceholder: string;
		buyerEmailLabel: string;
		buyerEmailPlaceholder: string;
		phoneLabel: string;
		phoneOptional: string;
		phonePlaceholder: string;
		recipientLabel: string;
		recipientPlaceholder: string;
		dedicationLabel: string;
		dedicationPlaceholder: string;
		privacySummary: string;
		privacyPrefix: string;
		privacyLinkText: string;
		privacyLinkAria: string;
		privacySuffix: string;
		requiredHint: string;
		submitLabel: string;
		submittingLabel: string;
		noscript: string;
		errors: {
			nameRequired: string;
			emailInvalid: string;
			recipientRequired: string;
			privacyRequired: string;
			rateLimit: string;
			server: string;
		};
		status: {
			deliveredTitle: string;
			deliveredBody: string;
			referenceLabel: string;
			dryRunBody: string;
		};
	};
	servicesCallout: {
		navLabel: string;
		kicker: string;
		title: string;
		lead: string;
		desc: string;
		cta: string;
	};
};

export const VOUCHER_CONTENT: Record<VoucherLang, VoucherLocaleContent> = {
	es: {
		seo: {
			title: 'Bono Regalo de Fisioterapia en Urnieta | Laguntza Fisioterapia',
			description:
				'Regala sesiones de fisioterapia en Urnieta (Gipuzkoa). Bonos de 1, 3 o 5 sesiones con validez de 12 meses. Solicítalo por WhatsApp o formulario.',
			breadcrumb: 'Bono regalo'
		},
		hero: {
			eyebrow: 'BONO REGALO · URNIETA, GIPUZKOA',
			titleLine1: 'Regala salud.',
			titleLine2: 'Regala fisioterapia.',
			desc: 'Un detalle útil para cuidar a quien quieres. Válido durante 12 meses en nuestra consulta de Urnieta.',
			whatsappCta: 'Pedir por WhatsApp'
		},
		tiersAriaLabel: 'Opciones de bono regalo',
		tiers: [
			{
				id: '1-session',
				index: '01',
				sessions: 1,
				label: '1 sesión',
				desc: 'Sesión individual de valoración y tratamiento',
				meta: 'Desde 50 €',
				whatsappLabel: 'Pedir por WhatsApp'
			},
			{
				id: '3-sessions',
				index: '02',
				sessions: 3,
				label: '3 sesiones',
				badge: 'Recomendado',
				recommended: true,
				desc: 'Seguimiento personalizado o recuperación',
				meta: 'Bono 3 sesiones',
				whatsappLabel: 'Pedir por WhatsApp'
			},
			{
				id: '5-sessions',
				index: '03',
				sessions: 5,
				label: '5 sesiones',
				desc: 'Plan completo de fisioterapia y ejercicio',
				meta: 'Validez 12 meses',
				whatsappLabel: 'Pedir por WhatsApp'
			}
		],
		preview: {
			clinicLabel: 'Laguntza Fisioterapia',
			voucherLabel: 'Bono Regalo',
			validity: 'Válido 12 meses',
			recipientPrefix: 'Para',
			footerLeft: 'Laguntza Fisioterapia · Bono Regalo',
			footerRight: 'Zubitxo Plaza 3, Urnieta',
			paymentNoteLead: 'Puedes abonar tu bono cómodamente mediante ',
			paymentMethods: 'Bizum, transferencia o en consulta',
			paymentNoteTail:
				'. Te lo enviaremos en formato digital listo para imprimir o te lo entregaremos en mano.'
		},
		redemption: {
			kicker: 'CÓMO FUNCIONA',
			heading: 'Fácil de regalar, cómodo de canjear.',
			lead: 'Sin pasarelas ni trámites complicados. Coordinas el bono directamente con Jokin y quien lo recibe elige sus citas a su ritmo durante 12 meses.',
			steps: [
				{
					number: '01',
					title: 'Elige el paquete y envíanos los datos',
					desc: 'Selecciona 1, 3 o 5 sesiones y rellena el formulario o escríbenos por WhatsApp con el nombre de quien recibe el bono.'
				},
				{
					number: '02',
					title: 'Confirma el pago como prefieras',
					desc: 'Recibirás el resumen imprimible por correo con las instrucciones para abonar mediante Bizum, transferencia o en consulta.'
				},
				{
					number: '03',
					title: 'Entrega el bono en papel o en digital',
					desc: 'Una vez confirmado el pago, activamos tu código de referencia. Puedes imprimir el bono desde el correo o recogerlo en nuestra consulta de Urnieta.'
				},
				{
					number: '04',
					title: '12 meses para reservar en Urnieta',
					desc: 'La persona destinataria solo tiene que escribir por WhatsApp o llamar con su referencia para acordar la primera cita.'
				}
			]
		},
		form: {
			heading: 'Solicita tu bono',
			selectedLabel: 'Bono seleccionado',
			buyerNameLabel: 'Nombre',
			buyerNamePlaceholder: 'Tu nombre',
			buyerEmailLabel: 'Email',
			buyerEmailPlaceholder: 'tu@email.com',
			phoneLabel: 'Teléfono',
			phoneOptional: 'opcional',
			phonePlaceholder: '688 734 113',
			recipientLabel: 'Nombre de quien recibe el bono',
			recipientPlaceholder: 'Nombre completo',
			dedicationLabel: 'Dedicatoria opcional',
			dedicationPlaceholder:
				'Escribe un mensaje breve para incluir en el bono...',
			privacySummary:
				'Jokin Ramos Gonzalez · Para gestionar tu solicitud de bono regalo, como parte del servicio solicitado. Destinatarios: la consulta y su proveedor de correo; posibles transferencias internacionales. Derechos: info@laguntzafisioterapia.com.',
			privacyPrefix: 'Confirmo que he recibido la ',
			privacyLinkText: 'información de privacidad',
			privacyLinkAria: 'Información de privacidad (se abre en otra pestaña)',
			privacySuffix: '',
			requiredHint: '* Campos obligatorios',
			submitLabel: 'Solicitar bono regalo',
			submittingLabel: 'Enviando…',
			noscript:
				'El formulario necesita JavaScript. Puedes solicitar tu bono regalo por teléfono o WhatsApp.',
			errors: {
				nameRequired: 'Indica tu nombre para tramitar el bono.',
				emailInvalid: 'Introduce un correo electrónico válido.',
				recipientRequired: 'Indica el nombre de la persona que recibe el bono.',
				privacyRequired:
					'Debes confirmar que has recibido la información de privacidad.',
				rateLimit:
					'Has enviado varias solicitudes. Inténtalo de nuevo en unos minutos.',
				server:
					'No se ha podido confirmar el envío. Tus datos siguen aquí; vuelve a intentarlo o escríbenos por WhatsApp.'
			},
			status: {
				deliveredTitle: '¡Solicitud recibida!',
				deliveredBody:
					'Te hemos enviado un correo con el resumen imprimible del bono y las instrucciones de pago (Bizum, transferencia o en consulta).',
				referenceLabel: 'Referencia',
				dryRunBody:
					'Solicitud validada correctamente. En este entorno de prueba no se envían correos.'
			}
		},
		servicesCallout: {
			navLabel: 'Bono regalo',
			kicker: 'BONO REGALO · URNIETA',
			title: '¿Quieres regalar fisioterapia?',
			lead: 'Elige entre 1, 3 o 5 sesiones válidas durante 12 meses.',
			desc: 'Solicita un bono regalo personalizado por WhatsApp o mediante nuestro formulario. Te enviamos una tarjeta lista para imprimir o puedes recogerla en consulta.',
			cta: 'Ver bonos regalo'
		}
	},
	eu: {
		seo: {
			title: 'Fisioterapia Opari-bonoa Urnietan | Laguntza Fisioterapia',
			description:
				'Oparitu fisioterapia saioak Urnietan (Gipuzkoa). 1, 3 edo 5 saioko opari-bonoak, 12 hilabeteko balioarekin. Eskatu WhatsApp edo formulario bidez.',
			breadcrumb: 'Opari-bonoa'
		},
		hero: {
			eyebrow: 'OPARI-BONOA · URNIETA, GIPUZKOA',
			titleLine1: 'Oparitu osasuna.',
			titleLine2: 'Oparitu fisioterapia.',
			desc: 'Maite duzuna zaintzeko opari erabilgarria. 12 hilabetez baliozkoa gure Urnietako kontsultan.',
			whatsappCta: 'WhatsApp bidez eskatu'
		},
		tiersAriaLabel: 'Opari-bonoaren aukerak',
		tiers: [
			{
				id: '1-session',
				index: '01',
				sessions: 1,
				label: 'Saio 1',
				desc: 'Balorazio eta tratamenduko banakako saioa',
				meta: '50 €-tik aurrera',
				whatsappLabel: 'WhatsApp bidez eskatu'
			},
			{
				id: '3-sessions',
				index: '02',
				sessions: 3,
				label: '3 saio',
				badge: 'Gomendatua',
				recommended: true,
				desc: 'Jarraipen pertsonalizatua edo errekuperazioa',
				meta: '3 saioko bonoa',
				whatsappLabel: 'WhatsApp bidez eskatu'
			},
			{
				id: '5-sessions',
				index: '03',
				sessions: 5,
				label: '5 saio',
				desc: 'Fisioterapia eta ariketa plan osoa',
				meta: '12 hilabeteko balioa',
				whatsappLabel: 'WhatsApp bidez eskatu'
			}
		],
		preview: {
			clinicLabel: 'Laguntza Fisioterapia',
			voucherLabel: 'Opari-bonoa',
			validity: '12 hilabetez baliozkoa',
			recipientPrefix: 'Norentzat',
			footerLeft: 'Laguntza Fisioterapia · Opari-bonoa',
			footerRight: 'Zubitxo Plaza 3, Urnieta',
			paymentNoteLead: 'Zure opari-bonoa eroso ordain dezakezu ',
			paymentMethods: 'Bizum, transferentzia edo kontsultan bertan',
			paymentNoteTail:
				'. Inprimatzeko prest dagoen formatu digitalean bidaliko dizugu edo eskura emango dizugu.'
		},
		redemption: {
			kicker: 'NOLA FUNTZIONATZEN DU',
			heading: 'Oparitzeko erraza, trukatzeko erosoa.',
			lead: 'Ordainketa-pasabide eta tramite konplexurik gabe. Bonoa zuzenean Jokinekin koordinatuko duzu, eta jasotzen duenak 12 hilabete izango ditu bere saioak adosteko.',
			steps: [
				{
					number: '01',
					title: 'Aukeratu paketea eta bidali datuak',
					desc: 'Aukeratu 1, 3 edo 5 saio eta bete formularioa edo idatzi WhatsApp bidez bonoa jasoko duen pertsonaren izenarekin.'
				},
				{
					number: '02',
					title: 'Baieztatu ordainketa nahi duzun moduan',
					desc: 'Inprimatzeko laburpena jasoko duzu emailez, Bizum, transferentzia edo kontsultan ordaintzeko jarraibideekin.'
				},
				{
					number: '03',
					title: 'Eman bonoa paperean edo digitalean',
					desc: 'Ordainketa baieztatutakoan erreferentzia-kodea aktibatuko dugu. Bonoa emailetik inprima dezakezu edo Urnietako kontsultan jaso.'
				},
				{
					number: '04',
					title: '12 hilabete Urnietan hitzordua hartzeko',
					desc: 'Bonoa jasotzen duenak WhatsApp bidez idatzi edo deitu besterik ez du egin behar bere erreferentziarekin, lehen saioa adosteko.'
				}
			]
		},
		form: {
			heading: 'Eskatu zure opari-bonoa',
			selectedLabel: 'Aukeratutako bonoa',
			buyerNameLabel: 'Izena',
			buyerNamePlaceholder: 'Zure izena',
			buyerEmailLabel: 'Emaila',
			buyerEmailPlaceholder: 'zure@emaila.com',
			phoneLabel: 'Telefonoa',
			phoneOptional: 'aukerakoa',
			phonePlaceholder: '688 734 113',
			recipientLabel: 'Bonoa jasoko duen pertsonaren izena',
			recipientPlaceholder: 'Izen-abizenak',
			dedicationLabel: 'Eskaintza (aukerakoa)',
			dedicationPlaceholder: 'Idatzi mezu labur bat bonoan sartzeko...',
			privacySummary:
				'Jokin Ramos Gonzalez · Zure opari-bono eskaera kudeatzeko, eskatutako zerbitzuaren barruan. Hartzaileak: kontsulta eta posta-hornitzailea; nazioarteko transferentziak egon daitezke. Eskubideak: info@laguntzafisioterapia.com.',
			privacyPrefix: '',
			privacyLinkText: 'Pribatutasunari buruzko informazioa',
			privacyLinkAria:
				'Pribatutasunari buruzko informazioa (beste fitxa batean irekitzen da)',
			privacySuffix: ' jaso dudala berresten dut',
			requiredHint: '* Derrigorrezko eremuak',
			submitLabel: 'Opari-bonoa eskatu',
			submittingLabel: 'Bidaltzen…',
			noscript:
				'Formularioak JavaScript behar du. Telefonoz edo WhatsApp bidez eska dezakezu opari-bonoa.',
			errors: {
				nameRequired: 'Idatzi zure izena eskaera izapidetzeko.',
				emailInvalid: 'Idatzi baliozko email helbide bat.',
				recipientRequired: 'Idatzi bonoa jasoko duen pertsonaren izena.',
				privacyRequired:
					'Pribatutasunari buruzko informazioa jaso duzula berretsi behar duzu.',
				rateLimit: 'Eskaera gehiegi. Saiatu berriro minutu batzuk barru.',
				server:
					'Ezin izan da bidalketa baieztatu. Zure datuak mantendu ditugu; saiatu berriro edo idatzi WhatsApp bidez.'
			},
			status: {
				deliveredTitle: 'Eskaera jaso dugu!',
				deliveredBody:
					'Inprimatzeko bonoaren laburpena eta ordainketa-jarraibideak (Bizum, transferentzia edo kontsultan) bidali dizkizugu emailez.',
				referenceLabel: 'Erreferentzia',
				dryRunBody:
					'Eskaera ongi baliozkotu da. Proba-ingurune honetan ez da emailik bidaltzen.'
			}
		},
		servicesCallout: {
			navLabel: 'Opari-bonoa',
			kicker: 'OPARI-BONOA · URNIETA',
			title: 'Fisioterapia oparitu nahi duzu?',
			lead: 'Aukeratu 1, 3 edo 5 saioren artean, 12 hilabetez baliozkoak.',
			desc: 'Eskatu opari-bono pertsonalizatua WhatsApp edo formulario bidez. Inprimatzeko prest dagoen txartela bidaliko dizugu edo kontsultan jaso dezakezu.',
			cta: 'Ikusi opari-bonoak'
		}
	}
};
