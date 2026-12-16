import assert from 'node:assert/strict';
import test from 'node:test';
import { removeEmployee } from './employees.mjs';
import { addShift, getWeekShifts, removeShift, updateShift } from './shifts.mjs';

const employees = [{ id: 1, name: 'Eksempel A' }, { id: 2, name: 'Eksempel B' }];
const values = { employeeId: 1, date: '2026-12-14', start: '08:00', end: '12:00' };
const existing = () => addShift([], employees, 1, values);

test('opretter en vagt med gyldig dato og begge tidsgrænser', () => {
  const fullDay = { ...values, date: '2028-02-29', end: '20:00' };
  assert.deepEqual(addShift([], employees, 1, fullDay), [{ id: 1, ...fullDay }]);
});

test('afviser ukendt medarbejder, ugyldig dato og ugyldige tider uden ændring', () => {
  const shifts = existing();
  assert.throws(() => addShift(shifts, employees, 2, { ...values, employeeId: 99 }),
    /eksisterende medarbejder/);
  for (const date of ['', '2026-02-29', '2026-12-32', '2026-1-01']) {
    assert.throws(() => addShift(shifts, employees, 2, { ...values, date }), /gyldig dato/);
  }
  for (const invalid of [{ start: '07:45' }, { end: '20:15' }, { start: '09:10' }]) {
    assert.throws(() => addShift(shifts, employees, 2, { ...values, ...invalid }), /15 minutter/);
  }
  for (const end of ['08:00', '09:00']) {
    assert.throws(() => addShift(shifts, employees, 2, { ...values, start: '09:00', end }),
      /Start skal være før slut/);
  }
  assert.deepEqual(shifts, [{ id: 1, ...values }]);
});

test('afviser overlap og tillader tilstødende vagter, andre medarbejdere og andre datoer', () => {
  const shifts = existing();
  assert.throws(() => addShift(shifts, employees, 2, { ...values, start: '11:45', end: '13:00' }),
    /overlapper/);
  assert.throws(() => addShift(shifts, employees, 2, values), /overlapper/);
  assert.equal(addShift(shifts, employees, 2, { ...values, start: '12:00', end: '16:00' }).length, 2);
  assert.equal(addShift(shifts, employees, 2, { ...values, employeeId: 2 }).length, 2);
  assert.equal(addShift(shifts, employees, 2, { ...values, date: '2026-12-15' }).length, 2);
});

test('ændrer en vagt uden selvkonflikt og afviser overlap med en anden vagt', () => {
  const adjacent = { ...values, start: '12:00', end: '16:00' };
  const shifts = addShift(existing(), employees, 2, adjacent);
  const updated = { ...values, start: '08:15' };
  assert.deepEqual(updateShift(shifts, employees, 1, updated),
    [{ id: 1, ...updated }, { id: 2, ...adjacent }]);
  assert.throws(() => updateShift(shifts, employees, 1, { ...updated, end: '12:15' }), /overlapper/);
  assert.deepEqual(shifts, [{ id: 1, ...values }, { id: 2, ...adjacent }]);
});

test('medarbejderen kan først slettes, når vagten er fjernet', () => {
  const shifts = existing();
  assert.throws(() => removeEmployee(employees, 1, shifts), /Fjern medarbejderens vagter først/);
  const remaining = removeShift(shifts, 1);
  assert.deepEqual(remaining, []);
  assert.deepEqual(removeEmployee(employees, 1, remaining), [employees[1]]);
  assert.equal(shifts.length, 1);
});

test('viser kun vagter fra mandag til søndag på tværs af årsskiftet', () => {
  const dates = ['2026-12-27', '2026-12-28', '2027-01-03', '2027-01-04'];
  const shifts = dates.reduce((list, date, index) =>
    addShift(list, employees, index + 1, { ...values, date }), []);
  assert.deepEqual(getWeekShifts(shifts, new Date(2027, 0, 1)), shifts.slice(1, 3));
});
