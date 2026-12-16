import { getWeekDates } from './dates.mjs';

export function dateKey(date) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validTime(value) {
  return /^(?:(?:0[89]|1[0-9]):(?:00|15|30|45)|20:00)$/.test(value);
}

function validateShift(shifts, employees, { employeeId, date, start, end }, editingId) {
  if (!employees.some(employee => employee.id === employeeId)) {
    throw new Error('Vælg en eksisterende medarbejder.');
  }
  if (!validDate(date)) throw new Error('Vælg en gyldig dato.');
  if (!validTime(start) || !validTime(end)) {
    throw new Error('Vælg tider mellem 08:00 og 20:00 i trin på 15 minutter.');
  }
  if (start >= end) throw new Error('Start skal være før slut.');

  if (shifts.some(shift =>
    shift.id !== editingId && shift.employeeId === employeeId && shift.date === date &&
    start < shift.end && shift.start < end
  )) {
    throw new Error('Medarbejderen har allerede en vagt, der overlapper.');
  }
  return { employeeId, date, start, end };
}

export function addShift(shifts, employees, id, values) {
  return [...shifts, { id, ...validateShift(shifts, employees, values) }];
}

export function updateShift(shifts, employees, id, values) {
  const updated = { id, ...validateShift(shifts, employees, values, id) };
  return shifts.map(shift => shift.id === id ? updated : shift);
}

export function removeShift(shifts, id) {
  return shifts.filter(shift => shift.id !== id);
}

export function getWeekShifts(shifts, date) {
  const days = new Set(getWeekDates(date).map(dateKey));
  return shifts.filter(shift => days.has(shift.date));
}
