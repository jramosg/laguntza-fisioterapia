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
