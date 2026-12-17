export type ScheduleLang = 'eu' | 'es';

export type ClinicScheduleRow = {
	id: 'mon-wed' | 'tue-thu' | 'fri';
	days: string;
	shortDays: string;
	times: string;
	slots: readonly string[];
};

export const ClinicSchedule: Record<
	ScheduleLang,
	readonly ClinicScheduleRow[]
> = {
	eu: [
		{
			id: 'mon-wed',
			days: 'Astelehena eta asteazkena',
			shortDays: 'Al / Az',
			times: '08:00–13:30 · 19:30–21:30',
			slots: ['08:00–13:30', '19:30–21:30']
		},
		{
			id: 'tue-thu',
			days: 'Asteartea eta osteguna',
			shortDays: 'Ar / Og',
			times: '08:00–13:30',
			slots: ['08:00–13:30']
		},
		{
			id: 'fri',
			days: 'Ostirala',
			shortDays: 'Or',
			times: '15:00–21:30',
			slots: ['15:00–21:30']
		}
	],
	es: [
		{
			id: 'mon-wed',
			days: 'Lunes y miércoles',
			shortDays: 'L / X',
			times: '08:00–13:30 · 19:30–21:30',
			slots: ['08:00–13:30', '19:30–21:30']
		},
		{
			id: 'tue-thu',
			days: 'Martes y jueves',
			shortDays: 'M / J',
			times: '08:00–13:30',
			slots: ['08:00–13:30']
		},
		{
			id: 'fri',
			days: 'Viernes',
			shortDays: 'V',
			times: '15:00–21:30',
			slots: ['15:00–21:30']
		}
	]
};

export const ClinicScheduleNote: Record<ScheduleLang, string> = {
	eu: 'Aldez aurreko hitzorduarekin',
	es: 'Atención con cita previa'
};

export function formatClinicScheduleText(lang: ScheduleLang): string {
	const conjunction = lang === 'eu' ? ' eta ' : ' y ';
	return (
		ClinicSchedule[lang]
			.map(row => `${row.days}: ${row.slots.join(conjunction)}`)
			.join('. ') + '.'
	);
}

export const ConsultationServices = [
	{
		slug: 'fisioterapia-gipuzkoa',
		labels: {
			eu: 'Fisioterapia orokorra',
			es: 'Fisioterapia general'
		}
	},
	{
		slug: 'terapia-manual-gipuzkoa',
		labels: {
			eu: 'Terapia manuala',
			es: 'Terapia manual'
		}
	},
	{
		slug: 'osteopatia-gipuzkoa',
		labels: {
			eu: 'Osteopatia',
			es: 'Osteopatía'
		}
	},
	{
		slug: 'rehabilitacion-ejercicio-terapeutico-gipuzkoa',
		labels: {
			eu: 'Errehabilitazioa eta ariketa terapeutikoa',
			es: 'Rehabilitación y ejercicio terapéutico'
		}
	},
	{
		slug: 'puncion-seca-gipuzkoa',
		labels: {
			eu: 'Puntzio lehorra',
			es: 'Punción seca'
		}
	},
	{
		slug: 'fisioterapia-deportiva-gipuzkoa',
		labels: {
			eu: 'Kirol-fisioterapia',
			es: 'Fisioterapia deportiva'
		}
	},
	{
		slug: 'otra-consulta',
		labels: {
			eu: 'Beste kontsulta bat',
			es: 'Otra consulta'
		}
	}
] as const;

export type ConsultationServiceSlug =
	(typeof ConsultationServices)[number]['slug'];

export const consultationServiceSlugs = ConsultationServices.map(
	service => service.slug
) as [ConsultationServiceSlug, ...ConsultationServiceSlug[]];

export function getConsultationServiceLabel(
	slug: string,
	lang: ScheduleLang
): string | undefined {
	return ConsultationServices.find(service => service.slug === slug)?.labels[
		lang
	];
}

export const PreferredTimeWindows = [
	{
		id: 'mornings-mon-thu',
		labels: {
			eu: 'Goizak Al–Og (08:00–13:30)',
			es: 'Mañanas L–J (08:00–13:30)'
		}
	},
	{
		id: 'evenings-mon-wed',
		labels: {
			eu: 'Arratsaldeak Al/Az (19:30–21:30)',
			es: 'Tardes L/X (19:30–21:30)'
		}
	},
	{
		id: 'friday-afternoon',
		labels: {
			eu: 'Ostiral arratsaldea (15:00–21:30)',
			es: 'Viernes tarde (15:00–21:30)'
		}
	},
	{
		id: 'flexible',
		labels: {
			eu: 'Malgua',
			es: 'Flexible'
		}
	}
] as const;

export type PreferredTimeWindowId = (typeof PreferredTimeWindows)[number]['id'];

export const preferredTimeWindowIds = PreferredTimeWindows.map(
	window => window.id
) as [PreferredTimeWindowId, ...PreferredTimeWindowId[]];

export function getPreferredTimeWindowLabel(
	id: string,
	lang: ScheduleLang
): string | undefined {
	return PreferredTimeWindows.find(window => window.id === id)?.labels[lang];
}
