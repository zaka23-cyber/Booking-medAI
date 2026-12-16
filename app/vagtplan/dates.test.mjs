import assert from 'node:assert/strict';
import test from 'node:test';
import { addDays, getMonday, getWeekDates } from './dates.mjs';

function localDate(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()];
}

test('finder samme mandag for alle syv ugedage', () => {
  for (let day = 25; day <= 31; day++) {
    const date = new Date(2027, 0, day, 23);
    assert.deepEqual(localDate(getMonday(date)), [2027, 1, 25]);
    assert.deepEqual(localDate(date), [2027, 1, day]);
  }
});

test('finder alle syv datoer over et årsskifte', () => {
  assert.deepEqual(getWeekDates(new Date(2027, 0, 1)).map(localDate), [
    [2026, 12, 28], [2026, 12, 29], [2026, 12, 30], [2026, 12, 31],
    [2027, 1, 1], [2027, 1, 2], [2027, 1, 3],
  ]);
});

test('medtager 29. februar og fortsætter i marts', () => {
  assert.deepEqual(getWeekDates(new Date(2028, 1, 29)).map(localDate), [
    [2028, 2, 28], [2028, 2, 29], [2028, 3, 1], [2028, 3, 2],
    [2028, 3, 3], [2028, 3, 4], [2028, 3, 5],
  ]);
});

test('skifter en uge frem og tilbage omkring sommertid', () => {
  const monday = new Date(2027, 2, 22);
  const next = addDays(monday, 7);
  assert.deepEqual(localDate(next), [2027, 3, 29]);
  assert.deepEqual(localDate(addDays(next, -7)), localDate(monday));
});
