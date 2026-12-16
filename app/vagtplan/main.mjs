import { addDays, getMonday, getWeekDates } from './dates.mjs';
import { addEmployee, removeEmployee, renameEmployee } from './employees.mjs';
import { addShift, dateKey, getWeekShifts, removeShift, updateShift } from './shifts.mjs';

const daysList = document.querySelector('#days');
const weekRange = document.querySelector('#week-range');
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

function resetShiftForm() {
  editingShiftId = null;
  shiftForm.reset();
  shiftDate.value = dateKey(monday);
  shiftError.textContent = '';
  shiftSave.textContent = 'Opret vagt';
  shiftCancel.hidden = true;
}

function renderShiftEmployees() {
  const selected = shiftEmployee.value;
  shiftEmployee.replaceChildren(
    new Option('Vælg medarbejder', ''),
    ...employees.map(employee => new Option(employee.name, employee.id))
  );
  shiftEmployee.value = employees.some(employee => String(employee.id) === selected) ? selected : '';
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

function renderWeek() {
  const dates = getWeekDates(monday);
  const weekShifts = getWeekShifts(shifts, monday);
  weekRange.textContent = dateFormat.formatRange(dates[0], dates[6]);
  daysList.replaceChildren(...dates.map(date => {
    const item = document.createElement('li');
    const time = document.createElement('time');
    time.dateTime = dateKey(date);
    time.textContent = dateFormat.format(date);
    item.append(weekdayFormat.format(date), time);
    const dayShifts = weekShifts.filter(shift => shift.date === time.dateTime);
    if (dayShifts.length) {
      dayShifts.sort((first, second) => first.start.localeCompare(second.start));
      const list = document.createElement('ul');
      list.className = 'shifts';
      list.append(...dayShifts.map(renderShift));
      item.append(list);
    }
    return item;
  }));
}

function changeWeek(days) {
  monday = addDays(monday, days);
  if (editingShiftId === null) shiftDate.value = dateKey(monday);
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
  renderShiftEmployees();
  empty.hidden = employees.length > 0;
  employeeList.replaceChildren(...employees.map(employee => {
    const item = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = employee.name;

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
      const rowIndex = employees.indexOf(employee);
      try {
        employees = removeEmployee(employees, employee.id, shifts);
      } catch (validationError) {
        employeeRemoveError.textContent = validationError.message;
        return;
      }
      employeeRemoveError.textContent = '';
      if (editingId === employee.id) resetForm();
      renderEmployees();
      const nextRow = employeeList.children[rowIndex] ?? employeeList.lastElementChild;
      (nextRow?.querySelector('button') ?? nameInput).focus();
    });

    actions.append(rename, remove);
    item.append(name, actions);
    return item;
  }));
}

document.querySelector('#previous').addEventListener('click', () => changeWeek(-7));
document.querySelector('#next').addEventListener('click', () => changeWeek(7));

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
      nextId += 1;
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
      shifts = addShift(shifts, employees, nextShiftId, values);
      nextShiftId += 1;
    } else {
      shifts = updateShift(shifts, employees, id, values);
    }
  } catch (validationError) {
    shiftError.textContent = validationError.message;
    return;
  }

  monday = getMonday(new Date(`${values.date}T12:00:00`));
  employeeRemoveError.textContent = '';
  resetShiftForm();
  renderWeek();
  const edited = daysList.querySelector(`[data-shift-id="${id}"]`);
  (edited ?? shiftDate).focus();
});

shiftCancel.addEventListener('click', () => {
  const edit = daysList.querySelector(`[data-shift-id="${editingShiftId}"]`);
  resetShiftForm();
  (edit ?? shiftDate).focus();
});

shiftForm.addEventListener('input', () => { shiftError.textContent = ''; });
nameInput.addEventListener('input', clearError);
resetShiftForm();
renderWeek();
renderEmployees();
