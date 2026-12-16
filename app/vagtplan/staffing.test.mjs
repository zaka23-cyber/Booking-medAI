import assert from 'node:assert/strict';
import test from 'node:test';
import { getWeekDates } from './dates.mjs';
import { dateKey, getWeekShifts, staffingGaps } from './shifts.mjs';

const shift = (start, end) => ({ start, end });
const gap = (start, end, missing = 1) => ({ start, end, missing });

test('viser ét samlet hul på hver af den tomme uges syv dage', () => {
  const week = new Date(2026, 11, 16, 12);
  const shifts = getWeekShifts([], week);
  const gaps = getWeekDates(week).map(date =>
    staffingGaps(shifts.filter(shift => shift.date === dateKey(date)))
  );
  assert.deepEqual(gaps, Array.from({ length: 7 }, () => [gap('08:00', '20:00')]));
});

test('viser ingen mangler ved mål nul eller ved fuld dækning', () => {
  assert.deepEqual(staffingGaps([], 0), []);
  assert.deepEqual(staffingGaps([shift('08:00', '20:00')]), []);
});

test('samler delvise huller og afgrænser dem på kvarteret', () => {
  assert.deepEqual(staffingGaps([
    shift('08:15', '10:00'),
    shift('14:15', '19:45'),
  ]), [
    gap('08:00', '08:15'),
    gap('10:00', '14:15'),
    gap('19:45', '20:00'),
  ]);
});

test('tæller samtidige vagter og opdeler hullet, når antallet af manglende ændres', () => {
  assert.deepEqual(staffingGaps([
    shift('08:00', '20:00'),
    shift('10:00', '12:00'),
  ], 3), [
    gap('08:00', '10:00', 2),
    gap('10:00', '12:00'),
    gap('12:00', '20:00', 2),
  ]);
});

test('tæller tilstødende vagter én gang ved deres fælles grænse', () => {
  const shifts = [shift('08:00', '10:00'), shift('10:00', '12:00')];
  assert.deepEqual(staffingGaps(shifts), [gap('12:00', '20:00')]);
  assert.deepEqual(staffingGaps(shifts, 2), [
    gap('08:00', '12:00'),
    gap('12:00', '20:00', 2),
  ]);
});
