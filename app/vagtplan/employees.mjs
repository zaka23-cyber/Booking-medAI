import { weeklyTotals } from './shifts.mjs';

function validateName(employees, rawName, currentId) {
  if (/[\r\n\u0085\u2028\u2029]/u.test(rawName)) {
    throw new Error('Navnet må ikke indeholde linjeskift.');
  }

  const name = rawName.trim();
  const length = [...name].length;
  if (length < 2 || length > 40) {
    throw new Error('Navnet skal være på 2–40 tegn.');
  }

  if (employees.some(employee =>
    employee.id !== currentId && employee.name.toLowerCase() === name.toLowerCase()
  )) {
    throw new Error('Navnet er allerede i brug.');
  }
  return name;
}

export function addEmployee(employees, id, rawName) {
  const name = validateName(employees, rawName);
  return [...employees, { id, name }];
}

export function renameEmployee(employees, id, rawName) {
  const name = validateName(employees, rawName, id);
  return employees.map(employee => employee.id === id ? { ...employee, name } : employee);
}

export function removeEmployee(employees, id, shifts = []) {
  if (shifts.some(shift => shift.employeeId === id)) {
    throw new Error('Fjern medarbejderens vagter først.');
  }
  return employees.filter(employee => employee.id !== id);
}

export function setWeeklyLimit(employees, id, hours, shifts) {
  const minutes = hours * 60;
  if (!Number.isInteger(minutes) || minutes < 60 || minutes > 3600 || minutes % 15 !== 0) {
    throw new Error('Vælg 1–60 timer i trin på et kvarter.');
  }
  if ([...weeklyTotals(shifts, id).values()].some(total => total > minutes)) {
    throw new Error('Der er allerede planlagt flere timer end grænsen i mindst én uge.');
  }
  return employees.map(employee =>
    employee.id === id ? { ...employee, weeklyLimitMinutes: minutes } : employee
  );
}
