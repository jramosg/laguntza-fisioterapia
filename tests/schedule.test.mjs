import assert from 'node:assert/strict';
import test from 'node:test';
import {
	ClinicSchedule,
	ClinicScheduleNote,
	formatClinicScheduleText
} from '../src/config/schedule.ts';

test('ClinicSchedule exposes matching bilingual split-hour rows', () => {
	assert.equal(ClinicSchedule.es.length, 3);
	assert.equal(ClinicSchedule.eu.length, 3);
	assert.deepEqual(
		ClinicSchedule.es.map(row => row.id),
		['mon-wed', 'tue-thu', 'fri']
	);
	assert.deepEqual(
		ClinicSchedule.eu.map(row => row.id),
		['mon-wed', 'tue-thu', 'fri']
	);
	assert.deepEqual(
		ClinicSchedule.es.map(row => row.slots),
		ClinicSchedule.eu.map(row => row.slots)
	);
	assert.equal(ClinicScheduleNote.es, 'Atención con cita previa');
	assert.equal(ClinicScheduleNote.eu, 'Aldez aurreko hitzorduarekin');
});

test('formatClinicScheduleText formats complete bilingual FAQ schedule copy', () => {
	assert.equal(
		formatClinicScheduleText('es'),
		'Lunes y miércoles: 08:00–13:30 y 19:30–21:30. Martes y jueves: 08:00–13:30. Viernes: 15:00–21:30.'
	);
	assert.equal(
		formatClinicScheduleText('eu'),
		'Astelehena eta asteazkena: 08:00–13:30 eta 19:30–21:30. Asteartea eta osteguna: 08:00–13:30. Ostirala: 15:00–21:30.'
	);
});
