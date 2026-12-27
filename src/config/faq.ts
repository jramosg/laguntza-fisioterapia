import type { Langs } from '@i18n/ui';
import { Practitioner } from '@config/practitioner';

export type FaqItem = { q: string; a: string };

type Bilingual = { eu: string; es: string };
type FaqSource = { q: Bilingual; a: Bilingual };

// Single source of truth for the FAQ. Both the visible <FAQ> section and the
// FAQPage structured data read from here, so the markup and schema can never
// drift apart (a Google requirement for FAQ rich results).
const faq: FaqSource[] = [
	{
		q: {
			eu: 'Non dago Laguntza Fisioterapia kontsulta eta Gipuzkoako zein eremutako pazienteak artatzen dituzu?',
			es: '¿Dónde está la consulta y qué zonas de Gipuzkoa atiendes?'
		},
		a: {
			eu: 'Zubitxo Plaza 3, 2. etxabea, 20130 Urnieta (Gipuzkoa). Donostia, Hernani, Andoain, Lasarte-Oria eta Astigarragatik oso gertu, aparkaleku erosoarekin eta garraio publikoa inguruan.',
			es: 'La consulta está en Zubitxo Plaza 3, bajo 2, 20130 Urnieta (Gipuzkoa), muy cerca de Donostia, Hernani, Andoain, Lasarte-Oria y Astigarraga. Hay aparcamiento cómodo y transporte público en los alrededores.'
		}
	},
	{
		q: {
			eu: 'Zer zerbitzu eskaintzen dituzu?',
			es: '¿Qué servicios ofreces?'
		},
		a: {
			eu: 'Fisioterapia orokorra, osteopatia, terapia manuala, puntzio lehorra, neuromodulazioa, errehabilitazioa eta ariketa terapeutikoak.',
			es: 'Fisioterapia general, osteopatía, terapia manual, punción seca, neuromodulación, rehabilitación y ejercicio terapéutico.'
		}
	},
	{
		q: {
			eu: 'Zein da ordutegia?',
			es: '¿Cuál es el horario?'
		},
		a: {
			eu: 'Astelehena eta asteazkena: 08:00–13:30 eta 19:30–21:30. Asteartea eta osteguna: 08:00–13:30. Ostirala: 15:00–21:30.',
			es: 'Lunes y miércoles: 08:00–13:30 y 19:30–21:30. Martes y jueves: 08:00–13:30. Viernes: 15:00–21:30.'
		}
	},
	{
		q: {
			eu: 'Nola har dezaket hitzordua?',
			es: '¿Cómo pido cita?'
		},
		a: {
			eu: 'Telefonoz 943 036 070 zenbakira deituz, WhatsApp bidez 688 734 113 zenbakira, edo info@laguntzafisioterapia.com helbidera idatziz.',
			es: 'Por teléfono en el 943 036 070, por WhatsApp en el 688 734 113 o escribiendo a info@laguntzafisioterapia.com.'
		}
	},
	{
		q: {
			eu: 'Fisioterapeuta kolegiatua al da?',
			es: '¿El fisioterapeuta está colegiado?'
		},
		a: {
			eu: `Bai. ${Practitioner.name} COFPVko ${Practitioner.registrationNumber} zenbakiko fisioterapeuta kolegiatua da (${Practitioner.collegeNameLocalized.eu}). ${Practitioner.qualifications[0].eu}.`,
			es: `Sí. ${Practitioner.name} es fisioterapeuta colegiado n.º ${Practitioner.registrationNumber} en el ${Practitioner.collegeName}. ${Practitioner.qualifications[0].es}.`
		}
	},
	{
		q: {
			eu: 'Zenbat irauten du saio bakoitzak?',
			es: '¿Cuánto dura cada sesión?'
		},
		a: {
			eu: 'Lehen saioak 60 minutu inguru irauten du, balorazioak denbora behar baitu. Hurrengo saioek 45 eta 50 minutu artean irauten dute, egun horretan tokatzen denaren arabera.',
			es: 'La primera sesión dura unos 60 minutos, porque la valoración necesita tiempo. Las siguientes duran entre 45 y 50 minutos, según lo que toque ese día.'
		}
	},
	{
		q: {
			eu: 'Mutuekin lan egiten duzue?',
			es: '¿Trabajáis con mutuas?'
		},
		a: {
			eu: 'Modu pribatuan artatzen dut, fakturarekin. Itzulketa-poliza askok zenbatekoaren zati bat estaltzen dute faktura aurkezten baduzu; beraz, merezi du hasi aurretik zure aseguruan galdetzea.',
			es: 'Atiendo de forma privada, con factura. Muchas pólizas de reembolso cubren parte del importe si presentas la factura, así que merece la pena preguntar en tu seguro antes de empezar.'
		}
	},
	{
		q: {
			eu: 'Zer da puntzio lehorra?',
			es: '¿Qué es la punción seca?'
		},
		a: {
			eu: 'Orratz fin bat erabiltzen duen teknika bat da, muskuluetako tentsio eta min puntuak (puntu gatillo miofaszialak) tratatzeko.',
			es: 'Es una técnica que utiliza una aguja fina para tratar los puntos de tensión y dolor muscular (puntos gatillo miofasciales).'
		}
	}
];

export function getFaq(lang: Langs): FaqItem[] {
	return faq.map(({ q, a }) => ({ q: q[lang], a: a[lang] }));
}
