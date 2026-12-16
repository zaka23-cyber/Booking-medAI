import assert from 'node:assert/strict';
import test from 'node:test';
import { addEmployee, setWeeklyLimit } from './employees.mjs';
import {
  addShift, addUnavailable, plannedMinutes, removeUnavailable, updateShift, weeklyLimit,
} from './shifts.mjs';

const employees = Object.freeze(addEmployee([], 1, 'Fiktiv A').map(Object.freeze));
const interval = (date, start = '08:00', end = '09:00') => ({ employeeId: 1, date, start, end });

test('bruger standardgrænsen og accepterer kun 1–60 timer i kvarterstrin', () => {
  assert.equal(weeklyLimit(employees[0]), 37 * 60);
  for (const hours of [1, 1.25, 60]) {
    assert.equal(weeklyLimit(setWeeklyLimit(employees, 1, hours, [])[0]), hours * 60);
  }
  for (const hours of [0, 61, 1.1, NaN]) {
    assert.throws(() => setWeeklyLimit(employees, 1, hours, []), /1–60/);
  }
  const fullWeek = ['2026-12-28', '2026-12-29', '2026-12-30'].reduce(
    (shifts, date, index) => addShift(shifts, employees, index + 1, interval(date, '08:00', '20:00')), []
  );
  const shifts = addShift(fullWeek, employees, 4, interval('2026-12-31'));
  assert.throws(() => addShift(shifts, employees, 5, interval('2027-01-01')), /timegrænse/);
  assert.equal(weeklyLimit(employees[0]), 37 * 60);
});

test('tæller kvarterer i samme uge over nytår og starter forfra mandag', () => {
  const limited = Object.freeze(setWeeklyLimit(employees, 1, 1.25, []).map(Object.freeze));
  const december = interval('2026-12-31', '08:00', '08:15');
  const sunday = interval('2027-01-03');
  const monday = interval('2027-01-04');
  let shifts = addShift([], limited, 1, december);
  shifts = addShift(shifts, limited, 2, sunday);
  shifts = addShift(shifts, limited, 3, monday);
  shifts.forEach(Object.freeze);
  Object.freeze(shifts);
  assert.equal(plannedMinutes(shifts, 1, new Date('2027-01-01T12:00:00')), 75);
  assert.equal(plannedMinutes(shifts, 1, new Date('2027-01-04T12:00:00')), 60);

  const sameSunday = interval(sunday.date, '09:00', '10:00');
  const changed = updateShift(shifts, limited, 2, sameSunday);
  assert.deepEqual(changed[1], { id: 2, ...sameSunday });
  assert.throws(() => updateShift(shifts, limited, 3, interval(sunday.date, '09:00', '09:15')), /timegrænse/);
  assert.throws(() => addShift(shifts, limited, 4, interval(sunday.date, '09:00', '09:15')), /timegrænse/);
  assert.throws(() => setWeeklyLimit(limited, 1, 1, shifts), /allerede planlagt/);
  assert.equal(weeklyLimit(setWeeklyLimit(limited, 1, 1.25, shifts)[0]), 75);
  assert.equal(weeklyLimit(limited[0]), 75);
  assert.deepEqual(shifts, [{ id: 1, ...december }, { id: 2, ...sunday }, { id: 3, ...monday }]);
});

test('genbruger vagtens dato- og tidsregler ved utilgængelighed', () => {
  for (const values of [
    interval('2026-02-29'),
    interval('2026-12-31', '07:45', '08:15'),
    interval('2026-12-31', '19:45', '20:15'),
    interval('2026-12-31', '08:10', '08:30'),
    interval('2026-12-31', '19:00', '08:00'),
  ]) {
    assert.throws(() => addUnavailable([], employees, [], 1, values), /dato|tider|Start/);
  }
});

test('afviser konflikter i begge retninger og bevarer vagter og utilgængelighed', () => {
  const values = interval('2026-12-31');
  const adjacent = interval(values.date, '09:00', '09:15');
  const overlap = interval(values.date, '08:45', '09:15');
  const unavailable = Object.freeze(addUnavailable([], employees, [], 1, values).map(Object.freeze));
  const shifts = Object.freeze(addShift([], employees, 1, adjacent, unavailable).map(Object.freeze));
  assert.throws(() => addShift(shifts, employees, 2, values, unavailable), /utilgængelig/);
  assert.throws(() => updateShift(shifts, employees, 1, overlap, unavailable), /utilgængelig/);
  assert.throws(() => addUnavailable(unavailable, employees, shifts, 2, overlap), /planlagt vagt/);

  assert.equal(addShift(shifts, employees, 2, interval('2027-01-01'), unavailable).length, 2);
  const twoEmployees = addEmployee(employees, 2, 'Fiktiv B');
  assert.equal(addShift(shifts, twoEmployees, 2, { ...values, employeeId: 2 }, unavailable).length, 2);
  assert.deepEqual(shifts, [{ id: 1, ...adjacent }]);
  assert.deepEqual(unavailable, [{ id: 1, ...values }]);
  assert.equal(addShift(shifts, employees, 2, values, removeUnavailable(unavailable, 1)).length, 2);
});
