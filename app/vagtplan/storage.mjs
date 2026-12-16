import { addEmployee, setWeeklyLimit } from './employees.mjs';
import { addShift, addUnavailable, dateKey, validDate } from './shifts.mjs';

export const planKey = 'vagtplan.plan';
const version = 1;

function invalidPlan() {
  throw new Error('Planen har ugyldige data.');
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function checkId(ids, id) {
  if (!Number.isSafeInteger(id) || id < 1 || ids.has(id)) invalidPlan();
  ids.add(id);
}

function isDate(value) {
  return typeof value === 'string' && validDate(value);
}

function validatePlan(data) {
  if (!isRecord(data) || data.version !== version) {
    throw new Error('Planens format eller version understøttes ikke.');
  }

  const { week, employees, shifts, unavailable, staffingTargets } = data;
  if (!isDate(week) || !Array.isArray(employees) || !Array.isArray(shifts) ||
      !Array.isArray(unavailable) || !Array.isArray(staffingTargets)) invalidPlan();

  const monday = new Date(`${week}T12:00:00`);
  if (monday.getDay() !== 1 || dateKey(monday) !== week) invalidPlan();

  if (employees.length > 50 || shifts.length + unavailable.length > 5000) {
    throw new Error('Planen må højst have 50 medarbejdere og 5000 vagter og tidsrum tilsammen.');
  }

  let checkedEmployees = [];
  const employeeIds = new Set();
  for (const employee of employees) {
    if (!isRecord(employee) || typeof employee.name !== 'string' ||
        employee.name !== employee.name.trim()) invalidPlan();
    checkId(employeeIds, employee.id);
    checkedEmployees = addEmployee(checkedEmployees, employee.id, employee.name);
    if (Object.hasOwn(employee, 'weeklyLimitMinutes')) {
      if (!Number.isInteger(employee.weeklyLimitMinutes)) invalidPlan();
      checkedEmployees = setWeeklyLimit(
        checkedEmployees, employee.id, employee.weeklyLimitMinutes / 60, []
      );
    }
  }

  function checkIntervals(intervals, addInterval) {
    const ids = new Set();
    let checkedIntervals = [];
    for (const interval of intervals) {
      if (!isRecord(interval) || !isDate(interval.date) ||
          typeof interval.start !== 'string' || typeof interval.end !== 'string') invalidPlan();
      checkId(ids, interval.id);
      checkedIntervals = addInterval(checkedIntervals, interval);
    }
    return checkedIntervals;
  }

  const checkedUnavailable = checkIntervals(unavailable, (intervals, interval) =>
    addUnavailable(intervals, checkedEmployees, [], interval.id, interval)
  );
  const checkedShifts = checkIntervals(shifts, (intervals, interval) =>
    addShift(intervals, checkedEmployees, interval.id, interval, checkedUnavailable)
  );

  const checkedTargets = new Map();
  for (const entry of staffingTargets) {
    if (!Array.isArray(entry) || entry.length !== 2) invalidPlan();
    const [date, target] = entry;
    if (!isDate(date) || !Number.isInteger(target) || target < 0 || target > 5 ||
        checkedTargets.has(date)) invalidPlan();
    checkedTargets.set(date, target);
  }

  return {
    version, week, employees: checkedEmployees, shifts: checkedShifts,
    unavailable: checkedUnavailable, staffingTargets: [...checkedTargets],
  };
}

export function savePlan(plan, getStorage = () => globalThis.localStorage) {
  const validated = validatePlan({ ...plan, version });
  try {
    getStorage().setItem(planKey, JSON.stringify(validated));
  } catch {
    throw new Error('Planen kunne ikke gemmes i browseren.');
  }
}

export function loadPlan(getStorage = () => globalThis.localStorage) {
  let stored;
  try {
    stored = getStorage().getItem(planKey);
  } catch {
    throw new Error('Browserens lager kunne ikke læses.');
  }
  if (stored === null) throw new Error('Der er ingen gemt plan.');

  let data;
  try {
    data = JSON.parse(stored);
  } catch {
    throw new Error('Den gemte plan indeholder ugyldig JSON.');
  }
  return validatePlan(data);
}
