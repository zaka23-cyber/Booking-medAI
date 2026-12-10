import assert from 'node:assert/strict';
import test from 'node:test';
import { addEmployee, removeEmployee, renameEmployee } from './employees.mjs';

const original = Object.freeze([Object.freeze({ id: 1, name: 'Fiktiv Å' })]);

test('opretter med trimmet navn og accepterer begge længdegrænser', () => {
  const added = addEmployee(original, 2, '  Øx  ');
  assert.deepEqual(added, [...original, { id: 2, name: 'Øx' }]);
  assert.equal(addEmployee(original, 2, 'a'.repeat(40))[1].name.length, 40);
});

test('afviser ugyldige og dublerede navne ved oprettelse og omdøbning', () => {
  const employees = Object.freeze([...original, Object.freeze({ id: 2, name: 'Fiktiv B' })]);
  for (const [name, message] of [
    [' a ', /2–40 tegn/],
    ['a'.repeat(41), /2–40 tegn/],
    ['\nFiktiv C', /linjeskift/],
    ['Fiktiv\rC', /linjeskift/],
    ['Fiktiv\u2028C', /linjeskift/],
    ['  fiktiv å  ', /allerede i brug/],
  ]) {
    assert.throws(() => addEmployee(employees, 3, name), message);
    assert.throws(() => renameEmployee(employees, 2, name), message);
  }
  assert.deepEqual(employees, [{ id: 1, name: 'Fiktiv Å' }, { id: 2, name: 'Fiktiv B' }]);
});

test('omdøber med samme id og tillader ændring af store og små bogstaver', () => {
  assert.deepEqual(renameEmployee(original, 1, ' fiktiv å '), [{ id: 1, name: 'fiktiv å' }]);
  assert.equal(original[0].name, 'Fiktiv Å');
});

test('fjerner kun den valgte medarbejder', () => {
  const employees = addEmployee(original, 2, 'Fiktiv B');
  assert.deepEqual(removeEmployee(employees, 2), original);
  assert.equal(employees.length, 2);
});
