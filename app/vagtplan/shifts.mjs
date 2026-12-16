import { getMonday, getWeekDates } from './dates.mjs';

export function dateKey(date) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validTime(value) {
  return /^(?:(?:0[89]|1[0-9]):(?:00|15|30|45)|20:00)$/.test(value);
}

function validateInterval(employees, { employeeId, date, start, end }) {
  const employee = employees.find(employee => employee.id === employeeId);
  if (!employee) throw new Error('Vælg en eksisterende medarbejder.');
  if (!validDate(date)) throw new Error('Vælg en gyldig dato.');
  if (!validTime(start) || !validTime(end)) {
    throw new Error('Vælg tider mellem 08:00 og 20:00 i trin på 15 minutter.');
  }
  if (start >= end) throw new Error('Start skal være før slut.');

  return employee;
}

function overlaps(interval, { employeeId, date, start, end }) {
  return interval.employeeId === employeeId && interval.date === date &&
    start < interval.end && interval.start < end;
}

function timeInMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function formatTime(minutes) {
  const hours = String(Math.floor(minutes / 60)).padStart(2, '0');
  return `${hours}:${String(minutes % 60).padStart(2, '0')}`;
}

export function staffingGaps(dayShifts, target = 1) {
  const gaps = [];
  if (target === 0) return gaps;

  for (let minute = 8 * 60; minute < 20 * 60; minute += 15) {
    const start = formatTime(minute);
    const end = formatTime(minute + 15);
    const actual = dayShifts.filter(shift => shift.start <= start && start < shift.end).length;
    const missing = target - actual;
    if (missing <= 0) continue;

    const previous = gaps.at(-1);
    if (previous?.end === start && previous.missing === missing) {
      previous.end = end;
    } else {
      gaps.push({ start, end, missing });
    }
  }
  return gaps;
}

export function duration({ start, end }) {
  return timeInMinutes(end) - timeInMinutes(start);
}

export function weeklyLimit(employee) {
  return employee.weeklyLimitMinutes ?? 37 * 60;
}

export function plannedMinutes(shifts, employeeId, weekDate) {
  return getWeekShifts(shifts, weekDate).reduce(
    (total, shift) => shift.employeeId === employeeId ? total + duration(shift) : total, 0
  );
}

export function weeklyTotals(shifts, employeeId) {
  const totals = new Map();
  for (const shift of shifts) {
    if (shift.employeeId !== employeeId) continue;
    const week = dateKey(getMonday(new Date(`${shift.date}T12:00:00`)));
    totals.set(week, (totals.get(week) ?? 0) + duration(shift));
  }
  return totals;
}

function validateShift(shifts, employees, values, unavailable, editingId) {
  const employee = validateInterval(employees, values);
  const otherShifts = shifts.filter(shift => shift.id !== editingId);
  if (otherShifts.some(shift => overlaps(shift, values))) {
    throw new Error('Medarbejderen har allerede en vagt, der overlapper.');
  }
  if (unavailable.some(interval => overlaps(interval, values))) {
    throw new Error('Vagten overlapper et tidsrum, hvor medarbejderen er utilgængelig.');
  }
  const weekDate = new Date(`${values.date}T12:00:00`);
  if (plannedMinutes(otherShifts, employee.id, weekDate) + duration(values) > weeklyLimit(employee)) {
    throw new Error('Vagten overskrider medarbejderens timegrænse for ugen.');
  }
}

export function addShift(shifts, employees, id, values, unavailable = []) {
  validateShift(shifts, employees, values, unavailable);
  const { employeeId, date, start, end } = values;
  return [...shifts, { id, employeeId, date, start, end }];
}

export function updateShift(shifts, employees, id, values, unavailable = []) {
  validateShift(shifts, employees, values, unavailable, id);
  const { employeeId, date, start, end } = values;
  return shifts.map(shift => shift.id === id ? { id, employeeId, date, start, end } : shift);
}

export function addUnavailable(unavailable, employees, shifts, id, values) {
  validateInterval(employees, values);
  if (shifts.some(shift => overlaps(shift, values))) {
    throw new Error('Tidsrummet overlapper en planlagt vagt for medarbejderen.');
  }
  const { employeeId, date, start, end } = values;
  return [...unavailable, { id, employeeId, date, start, end }];
}

export function removeUnavailable(unavailable, id) {
  return unavailable.filter(interval => interval.id !== id);
}

export function removeShift(shifts, id) {
  return shifts.filter(shift => shift.id !== id);
}

export function getWeekShifts(shifts, date) {
  const days = new Set(getWeekDates(date).map(dateKey));
  return shifts.filter(shift => days.has(shift.date));
}

export function nextAvailableId(records, candidate = 1) {
  const used = new Set(records.map(record => record.id));
  while (used.has(candidate) || !Number.isSafeInteger(candidate)) {
    candidate = candidate >= Number.MAX_SAFE_INTEGER ? 1 : candidate + 1;
  }
  return candidate;
}

export function copyWeek(shifts, employees, unavailable, sourceDate, targetDate, nextId = 1) {
  if (!validDate(targetDate)) throw new Error('Vælg en dato i målugen.');

  const sourceDays = getWeekDates(sourceDate).map(dateKey);
  const targetDays = getWeekDates(new Date(`${targetDate}T12:00:00`)).map(dateKey);
  if (sourceDays[0] === targetDays[0]) {
    throw new Error('Vælg en anden uge end den viste uge.');
  }

  let result = shifts;
  for (const shift of getWeekShifts(shifts, sourceDate)) {
    const date = targetDays[sourceDays.indexOf(shift.date)];
    const id = nextAvailableId(result, nextId);
    result = addShift(result, employees, id, { ...shift, date }, unavailable);
    nextId = id + 1;
  }
  return result;
}
