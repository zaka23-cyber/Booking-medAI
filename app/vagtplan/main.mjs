import { addDays, getMonday, getWeekDates } from './dates.mjs';
import { weekCsv } from './csv.mjs';
import { addEmployee, removeEmployee, renameEmployee, setWeeklyLimit } from './employees.mjs';
import {
  addShift, addUnavailable, copyWeek, dateKey, getWeekShifts, nextAvailableId, plannedMinutes,
  removeShift, removeUnavailable, staffingGaps, updateShift, weeklyLimit,
} from './shifts.mjs';
import { loadPlan, savePlan } from './storage.mjs';

const daysList = document.querySelector('#days');
const weekRange = document.querySelector('#week-range');
const copyWeekDate = document.querySelector('#copy-week-date');
const copyWeekStatus = document.querySelector('#copy-week-status');
const employeeList = document.querySelector('#employees');
const empty = document.querySelector('#empty');
const form = document.querySelector('#employee-form');
const nameInput = document.querySelector('#employee-name');
const error = document.querySelector('#name-error');
const save = document.querySelector('#save');
const cancel = document.querySelector('#cancel');

const shiftForm = document.querySelector('#shift-form');
const shiftDate = document.querySelector('#shift-date');
const shiftEmployee = document.querySelector('#shift-employee');
const shiftStart = document.querySelector('#shift-start');
const shiftEnd = document.querySelector('#shift-end');
const shiftError = document.querySelector('#shift-error');
const shiftSave = document.querySelector('#shift-save');
const shiftCancel = document.querySelector('#shift-cancel');
const unavailableForm = document.querySelector('#unavailable-form');
const unavailableDate = document.querySelector('#unavailable-date');
const unavailableEmployee = document.querySelector('#unavailable-employee');
const unavailableStart = document.querySelector('#unavailable-start');
const unavailableEnd = document.querySelector('#unavailable-end');
const unavailableError = document.querySelector('#unavailable-error');
const employeeRemoveError = document.querySelector('#employee-remove-error');

const weekdayFormat = new Intl.DateTimeFormat('da-DK', { weekday: 'long' });
const dateFormat = new Intl.DateTimeFormat('da-DK', {
  day: 'numeric', month: 'numeric', year: 'numeric',
});

let monday = getMonday(new Date());
let employees = [];
let nextId = 1;
let editingId = null;
let shifts = [];
let nextShiftId = 1;
let editingShiftId = null;
let unavailable = [];
let nextUnavailableId = 1;
let staffingTargets = new Map();

const planStatus = document.querySelector('#plan-status');

const hoursFormat = new Intl.NumberFormat('da-DK');

function resetShiftForm() {
  editingShiftId = null;
  shiftForm.reset();
  shiftDate.value = dateKey(monday);
  shiftError.textContent = '';
  shiftSave.textContent = 'Opret vagt';
  shiftCancel.hidden = true;
}

function renderEmployeeOptions(select) {
  const selected = select.value;
  select.replaceChildren(
    new Option('Vælg medarbejder', ''),
    ...employees.map(employee => new Option(employee.name, employee.id))
  );
  select.value = employees.some(employee => String(employee.id) === selected) ? selected : '';
}

function renderShift(shift) {
  const item = document.createElement('li');
  const employee = employees.find(employee => employee.id === shift.employeeId);
  const label = `${employee.name}, ${shift.start}–${shift.end}`;
  const actions = document.createElement('div');
  actions.className = 'actions';
  const edit = actionButton('Ret', label, () => {
    editingShiftId = shift.id;
    shiftDate.value = shift.date;
    shiftEmployee.value = shift.employeeId;
    shiftStart.value = shift.start;
    shiftEnd.value = shift.end;
    shiftError.textContent = '';
    shiftSave.textContent = 'Gem vagt';
    shiftCancel.hidden = false;
    shiftDate.focus();
  });
  edit.dataset.shiftId = shift.id;

  const remove = actionButton('Slet', label, () => {
    shifts = removeShift(shifts, shift.id);
    employeeRemoveError.textContent = '';
    if (editingShiftId === shift.id) resetShiftForm();
    renderWeek();
    shiftDate.focus();
  });

  actions.append(edit, remove);
  item.append(label, actions);
  return item;
}

function renderUnavailable(interval) {
  const item = document.createElement('li');
  const employee = employees.find(employee => employee.id === interval.employeeId);
  const label = `${employee.name}, utilgængelig ${interval.start}–${interval.end}`;
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(actionButton('Fjern', label, () => {
    unavailable = removeUnavailable(unavailable, interval.id);
    unavailableError.textContent = '';
    renderWeek();
    unavailableDate.focus();
  }));
  item.append(label, actions);
  return item;
}

function renderHours() {
  for (const employee of employees) {
    const total = employeeList.querySelector(`[data-hours-id="${employee.id}"]`);
    const planned = hoursFormat.format(plannedMinutes(shifts, employee.id, monday) / 60);
    const limit = hoursFormat.format(weeklyLimit(employee) / 60);
    total.textContent = `${planned} af ${limit} timer planlagt i ugen`;
  }
}

function renderStaffing(date, dayShifts) {
  const section = document.createElement('div');
  const label = document.createElement('label');
  const select = document.createElement('select');
  select.id = `staffing-target-${date}`;
  label.htmlFor = select.id;
  label.textContent = 'Bemandingsmål';
  select.setAttribute('aria-label', `Bemandingsmål for ${dateFormat.format(new Date(`${date}T12:00:00`))}`);
  for (let target = 0; target <= 5; target += 1) {
    select.add(new Option(String(target), target));
  }
  select.value = String(staffingTargets.get(date) ?? 1);

  const result = document.createElement('div');
  result.setAttribute('aria-live', 'polite');
  function updateGaps() {
    const gaps = staffingGaps(dayShifts, Number(select.value));
    if (gaps.length === 0) {
      const message = document.createElement('p');
      message.textContent = 'Ingen mangler';
      result.replaceChildren(message);
      return;
    }

    const list = document.createElement('ul');
    list.className = 'staffing-gaps';
    for (const { start, end, missing } of gaps) {
      const item = document.createElement('li');
      const noun = missing === 1 ? 'medarbejder' : 'medarbejdere';
      item.textContent = `${start}–${end}: mangler ${missing} ${noun}`;
      list.append(item);
    }
    result.replaceChildren(list);
  }

  select.addEventListener('change', () => {
    staffingTargets.set(date, Number(select.value));
    updateGaps();
  });
  updateGaps();
  section.append(label, select, result);
  return section;
}

function renderWeek() {
  const dates = getWeekDates(monday);
  const weekShifts = getWeekShifts(shifts, monday);
  const weekUnavailable = getWeekShifts(unavailable, monday);
  weekRange.textContent = dateFormat.formatRange(dates[0], dates[6]);
  copyWeekStatus.textContent = '';
  daysList.replaceChildren(...dates.map(date => {
    const item = document.createElement('li');
    const time = document.createElement('time');
    time.dateTime = dateKey(date);
    time.textContent = dateFormat.format(date);
    item.append(weekdayFormat.format(date), time);
    const dayShifts = weekShifts.filter(shift => shift.date === time.dateTime);
    const dayUnavailable = weekUnavailable.filter(interval => interval.date === time.dateTime);
    item.append(renderStaffing(time.dateTime, dayShifts));
    if (dayShifts.length || dayUnavailable.length) {
      dayShifts.sort((first, second) => first.start.localeCompare(second.start));
      const list = document.createElement('ul');
      list.className = 'shifts';
      list.append(...dayShifts.map(renderShift), ...dayUnavailable.map(renderUnavailable));
      item.append(list);
    }
    return item;
  }));
  renderHours();
}

function changeWeek(days) {
  monday = addDays(monday, days);
  if (editingShiftId === null) shiftDate.value = dateKey(monday);
  unavailableDate.value = dateKey(monday);
  renderWeek();
}

function clearError() {
  error.textContent = '';
  nameInput.removeAttribute('aria-invalid');
}

function resetForm() {
  editingId = null;
  form.reset();
  clearError();
  save.textContent = 'Opret medarbejder';
  cancel.hidden = true;
}

function actionButton(label, context, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.setAttribute('aria-label', `${label} ${context}`);
  button.addEventListener('click', action);
  return button;
}

function renderEmployees() {
  renderEmployeeOptions(shiftEmployee);
  renderEmployeeOptions(unavailableEmployee);
  empty.hidden = employees.length > 0;
  employeeList.replaceChildren(...employees.map(employee => {
    const item = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = employee.name;

    const hours = document.createElement('span');
    hours.dataset.hoursId = employee.id;
    const limitForm = document.createElement('form');
    limitForm.noValidate = true;
    const limitLabel = document.createElement('label');
    limitLabel.textContent = 'Ugentlig timegrænse';
    const limitInput = document.createElement('input');
    limitInput.type = 'number';
    limitInput.min = '1';
    limitInput.max = '60';
    limitInput.step = '0.25';
    limitInput.required = true;
    limitInput.value = String(weeklyLimit(employee) / 60);
    limitInput.id = `weekly-limit-${employee.id}`;
    limitLabel.htmlFor = limitInput.id;
    limitInput.setAttribute('aria-label', `Ugentlig timegrænse for ${employee.name}`);
    const limitSave = document.createElement('button');
    limitSave.textContent = 'Gem grænse';
    const limitError = document.createElement('p');
    limitError.setAttribute('role', 'alert');
    limitError.className = 'planning-error';
    limitForm.append(limitLabel, limitInput, limitSave, limitError);
    limitForm.addEventListener('submit', event => {
      event.preventDefault();
      try {
        employees = setWeeklyLimit(employees, employee.id, limitInput.valueAsNumber, shifts);
      } catch (validationError) {
        limitError.textContent = validationError.message;
        return;
      }
      limitError.textContent = '';
      renderHours();
    });
    limitInput.addEventListener('input', () => { limitError.textContent = ''; });

    const actions = document.createElement('div');
    actions.className = 'actions';
    const rename = actionButton('Omdøb', employee.name, () => {
      editingId = employee.id;
      nameInput.value = employee.name;
      clearError();
      save.textContent = 'Gem navn';
      cancel.hidden = false;
      nameInput.focus();
      nameInput.select();
    });
    rename.dataset.employeeId = employee.id;

    const remove = actionButton('Fjern', employee.name, () => {
      const rowIndex = employees.findIndex(current => current.id === employee.id);
      try {
        employees = removeEmployee(employees, employee.id, shifts);
      } catch (validationError) {
        employeeRemoveError.textContent = validationError.message;
        return;
      }
      employeeRemoveError.textContent = '';
      unavailable = unavailable.filter(interval => interval.employeeId !== employee.id);
      if (editingId === employee.id) resetForm();
      renderEmployees();
      renderWeek();
      const nextRow = employeeList.children[rowIndex] ?? employeeList.lastElementChild;
      (nextRow?.querySelector('[data-employee-id]') ?? nameInput).focus();
    });

    actions.append(rename, remove);
    item.append(name, hours, actions, limitForm);
    return item;
  }));
  renderHours();
}

document.querySelector('#save-plan').addEventListener('click', () => {
  try {
    savePlan({
      week: dateKey(monday), employees, shifts, unavailable, staffingTargets: [...staffingTargets],
    });
    planStatus.textContent = 'Planen er gemt.';
  } catch (error) {
    planStatus.textContent = error.message;
  }
});

document.querySelector('#load-plan').addEventListener('click', () => {
  let plan;
  try {
    plan = loadPlan();
  } catch (error) {
    planStatus.textContent = error.message;
    return;
  }

  monday = new Date(`${plan.week}T12:00:00`);
  ({ employees, shifts, unavailable } = plan);
  staffingTargets = new Map(plan.staffingTargets);
  nextId = nextAvailableId(employees);
  nextShiftId = nextAvailableId(shifts);
  nextUnavailableId = nextAvailableId(unavailable);

  resetForm();
  resetShiftForm();
  unavailableForm.reset();
  unavailableDate.value = dateKey(monday);
  unavailableError.textContent = '';
  employeeRemoveError.textContent = '';
  renderEmployees();
  renderWeek();
  planStatus.textContent = 'Den gemte plan er hentet.';
});

document.querySelector('#previous').addEventListener('click', () => changeWeek(-7));
document.querySelector('#next').addEventListener('click', () => changeWeek(7));

document.querySelector('#copy-week-form').addEventListener('submit', event => {
  event.preventDefault();
  const previousCount = shifts.length;
  try {
    shifts = copyWeek(shifts, employees, unavailable, monday, copyWeekDate.value, nextShiftId);
  } catch (error) {
    copyWeekStatus.textContent = error.message;
    return;
  }
  const copied = shifts.length - previousCount;
  if (copied === 0) {
    copyWeekStatus.textContent = 'Den viste uge har ingen vagter at kopiere.';
    return;
  }
  nextShiftId = nextAvailableId(shifts, nextShiftId);
  copyWeekStatus.textContent = copied === 1 ? '1 vagt kopieret.' : `${copied} vagter kopieret.`;
});

copyWeekDate.addEventListener('input', () => { copyWeekStatus.textContent = ''; });

document.querySelector('#export-week').addEventListener('click', () => {
  const blob = new Blob(['\uFEFF', weekCsv(shifts, employees, monday)], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `vagtplan-${dateKey(monday)}.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

cancel.addEventListener('click', () => {
  const rename = employeeList.querySelector(`[data-employee-id="${editingId}"]`);
  resetForm();
  rename.focus();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  const id = editingId;
  try {
    if (id === null) {
      employees = addEmployee(employees, nextId, nameInput.value);
      nextId = nextAvailableId(employees, nextId + 1);
    } else {
      employees = renameEmployee(employees, id, nameInput.value);
    }
  } catch (validationError) {
    error.textContent = validationError.message;
    nameInput.setAttribute('aria-invalid', 'true');
    nameInput.focus();
    return;
  }

  resetForm();
  renderEmployees();
  renderWeek();
  const target = id === null ? nameInput : employeeList.querySelector(`[data-employee-id="${id}"]`);
  target.focus();
});

shiftForm.addEventListener('submit', event => {
  event.preventDefault();
  const values = {
    employeeId: Number(shiftEmployee.value),
    date: shiftDate.value,
    start: shiftStart.value,
    end: shiftEnd.value,
  };
  const id = editingShiftId;
  try {
    if (id === null) {
      shifts = addShift(shifts, employees, nextShiftId, values, unavailable);
      nextShiftId = nextAvailableId(shifts, nextShiftId + 1);
    } else {
      shifts = updateShift(shifts, employees, id, values, unavailable);
    }
  } catch (validationError) {
    shiftError.textContent = validationError.message;
    return;
  }

  monday = getMonday(new Date(`${values.date}T12:00:00`));
  employeeRemoveError.textContent = '';
  resetShiftForm();
  unavailableDate.value = dateKey(monday);
  renderWeek();
  const edited = daysList.querySelector(`[data-shift-id="${id}"]`);
  (edited ?? shiftDate).focus();
});

shiftCancel.addEventListener('click', () => {
  const edit = daysList.querySelector(`[data-shift-id="${editingShiftId}"]`);
  resetShiftForm();
  (edit ?? shiftDate).focus();
});

unavailableForm.addEventListener('submit', event => {
  event.preventDefault();
  const values = {
    employeeId: Number(unavailableEmployee.value),
    date: unavailableDate.value,
    start: unavailableStart.value,
    end: unavailableEnd.value,
  };
  try {
    unavailable = addUnavailable(unavailable, employees, shifts, nextUnavailableId, values);
    nextUnavailableId = nextAvailableId(unavailable, nextUnavailableId + 1);
  } catch (validationError) {
    unavailableError.textContent = validationError.message;
    return;
  }

  monday = getMonday(new Date(`${values.date}T12:00:00`));
  if (editingShiftId === null) shiftDate.value = dateKey(monday);
  unavailableForm.reset();
  unavailableDate.value = dateKey(monday);
  unavailableError.textContent = '';
  renderWeek();
  unavailableDate.focus();
});

unavailableForm.addEventListener('input', () => { unavailableError.textContent = ''; });
shiftForm.addEventListener('input', () => { shiftError.textContent = ''; });
nameInput.addEventListener('input', clearError);
resetShiftForm();
unavailableDate.value = dateKey(monday);
renderEmployees();
renderWeek();
