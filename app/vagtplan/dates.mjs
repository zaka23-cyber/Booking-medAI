export function addDays(date, days) {
  const result = new Date(date);
  result.setHours(12, 0, 0, 0);
  result.setDate(result.getDate() + days);
  return result;
}

export function getMonday(date) {
  return addDays(date, -((date.getDay() + 6) % 7));
}

export function getWeekDates(date) {
  const monday = getMonday(date);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}
