import { duration, getWeekShifts } from './shifts.mjs';

function csvField(value) {
  if (/^[\t\r\n]|^\s*[=+\-@＝＋－＠]/u.test(value)) value = `'${value}`;
  return /[;"\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function weekCsv(shifts, employees, weekDate) {
  const names = new Map(employees.map(employee => [employee.id, employee.name]));
  const rows = ['Medarbejder;ISO-dato;Start;Slut;Timer'];
  for (const shift of getWeekShifts(shifts, weekDate)) {
    const hours = String(duration(shift) / 60).replace('.', ',');
    rows.push([names.get(shift.employeeId), shift.date, shift.start, shift.end, hours]
      .map(csvField).join(';'));
  }
  return rows.join('\r\n') + '\r\n';
}
