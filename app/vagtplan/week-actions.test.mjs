import assert from 'node:assert/strict';
import test from 'node:test';
import { weekCsv } from './csv.mjs';
import { copyWeek } from './shifts.mjs';

const source = new Date('2025-12-29T12:00:00');
const employees = [{ id: 1, name: 'Fiktiv medarbejder', weeklyLimitMinutes: 240 }];

function shift(id, date, start = '08:00', end = '10:00') {
  return { id, employeeId: 1, date, start, end };
}

test('kopierer kun kildeugens vagter til de samme ugedage med ledige id’er', () => {
  const shifts = [
    shift(1, '2025-12-29'), shift(2, '2026-01-04'),
    shift(3, '2026-01-06', '12:00', '13:00'), shift(5, '2025-12-28'),
  ];
  const result = copyWeek(shifts, [{ ...employees[0], weeklyLimitMinutes: 300 }], [],
    source, '2026-01-10', 3);
  assert.deepEqual(result, [...shifts, shift(4, '2026-01-05'), shift(6, '2026-01-11')]);
  assert.equal(shifts.length, 4);
});

test('afviser hele kopieringen, når den sidste vagt overlapper en eksisterende vagt', () => {
  const shifts = [shift(1, '2025-12-29'), shift(2, '2026-01-04'), shift(3, '2026-01-11')];
  const before = structuredClone(shifts);
  assert.throws(() => copyWeek(shifts, employees, [], source, '2026-01-05'), /allerede en vagt/);
  assert.deepEqual(shifts, before);
});

test('afviser hele kopieringen ved utilgængelighed eller overskredet timegrænse', () => {
  const shifts = [
    shift(1, '2025-12-29'), shift(2, '2026-01-04'), shift(3, '2026-01-06', '12:00', '13:00'),
  ];
  const unavailable = [shift(1, '2026-01-11', '09:00', '10:00')];
  const before = structuredClone({ shifts, employees, unavailable });
  assert.throws(() => copyWeek(shifts, employees, unavailable, source, '2026-01-05'), /utilgængelig/);
  assert.throws(() => copyWeek(shifts, employees, [], source, '2026-01-05'), /timegrænse/);
  assert.deepEqual({ shifts, employees, unavailable }, before);
});

test('afviser samme uge og ugyldige datoer, og håndterer en tom kildeuge', () => {
  assert.throws(() => copyWeek([], employees, [], source, '2026-01-04'), /anden uge/);
  assert.throws(() => copyWeek([], employees, [], source, '2026-02-30'), /dato i målugen/);
  assert.deepEqual(copyWeek([], employees, [], source, '2026-01-05'), []);
});

test('CSV har ugefilter, numeriske timer, escaping og beskyttelse mod formler', () => {
  const shifts = [shift(1, '2026-01-04', '08:00', '09:15'), shift(2, '2026-01-05')];
  const header = 'Medarbejder;ISO-dato;Start;Slut;Timer\r\n';
  assert.equal(weekCsv([], employees, source), header);
  for (const prefix of ['=', '+', '-', '@', '＠', '  =']) {
    const names = [{ id: 1, name: prefix + 'Fiktiv;"Navn"' }];
    assert.equal(weekCsv(shifts, names, source),
      header + `"'${prefix}Fiktiv;""Navn""";2026-01-04;08:00;09:15;1,25\r\n`);
  }
});
