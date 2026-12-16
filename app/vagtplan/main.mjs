import { addDays, getMonday, getWeekDates } from './dates.mjs';
import { addEmployee, removeEmployee, renameEmployee } from './employees.mjs';

const daysList = document.querySelector('#days');
const weekRange = document.querySelector('#week-range');
const employeeList = document.querySelector('#employees');
const empty = document.querySelector('#empty');
const form = document.querySelector('#employee-form');
const nameInput = document.querySelector('#employee-name');
const error = document.querySelector('#name-error');
const save = document.querySelector('#save');
const cancel = document.querySelector('#cancel');

const weekdayFormat = new Intl.DateTimeFormat('da-DK', { weekday: 'long' });
const dateFormat = new Intl.DateTimeFormat('da-DK', {
  day: 'numeric', month: 'numeric', year: 'numeric',
});

let monday = getMonday(new Date());
let employees = [];
let nextId = 1;
let editingId = null;

function renderWeek() {
  const dates = getWeekDates(monday);
  weekRange.textContent = dateFormat.formatRange(dates[0], dates[6]);
  daysList.replaceChildren(...dates.map(date => {
    const item = document.createElement('li');
    const time = document.createElement('time');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    time.dateTime = `${date.getFullYear()}-${month}-${day}`;
    time.textContent = dateFormat.format(date);
    item.append(weekdayFormat.format(date), time);
    return item;
  }));
}

function changeWeek(days) {
  monday = addDays(monday, days);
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

function employeeButton(label, employee, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.setAttribute('aria-label', `${label} ${employee.name}`);
  button.addEventListener('click', action);
  return button;
}

function renderEmployees() {
  empty.hidden = employees.length > 0;
  employeeList.replaceChildren(...employees.map(employee => {
    const item = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = employee.name;

    const actions = document.createElement('div');
    actions.className = 'actions';
    const rename = employeeButton('Omdøb', employee, () => {
      editingId = employee.id;
      nameInput.value = employee.name;
      clearError();
      save.textContent = 'Gem navn';
      cancel.hidden = false;
      nameInput.focus();
      nameInput.select();
    });
    rename.dataset.employeeId = employee.id;

    const remove = employeeButton('Fjern', employee, () => {
      const rowIndex = employees.indexOf(employee);
      employees = removeEmployee(employees, employee.id);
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
  const target = id === null ? nameInput : employeeList.querySelector(`[data-employee-id="${id}"]`);
  target.focus();
});

nameInput.addEventListener('input', clearError);
renderWeek();
renderEmployees();
