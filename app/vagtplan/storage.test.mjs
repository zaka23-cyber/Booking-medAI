import assert from 'node:assert/strict';
import test from 'node:test';
import { plannedMinutes, staffingGaps, weeklyLimit } from './shifts.mjs';
import { loadPlan, planKey, savePlan } from './storage.mjs';

const week = '2026-12-28';

function examplePlan() {
  return {
    version: 1,
    week,
    employees: [
      { id: 1, name: 'Fiktiv A', weeklyLimitMinutes: 75 },
      { id: 2, name: 'Fiktiv B' },
    ],
    shifts: [
      { id: 1, employeeId: 1, date: week, start: '08:00', end: '09:00' },
      { id: 2, employeeId: 2, date: week, start: '08:00', end: '10:00' },
      { id: 3, employeeId: 1, date: '2027-01-03', start: '09:00', end: '09:15' },
    ],
    unavailable: [{ id: 1, employeeId: 1, date: week, start: '09:00', end: '10:00' }],
    staffingTargets: [[week, 2], ['2027-01-04', 0]],
  };
}

function memoryStorage() {
  const values = new Map();
  return {
    values,
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}

test('gemmer én post og genskaber hele planen og dens beregninger', () => {
  const storage = memoryStorage();
  const original = examplePlan();
  savePlan(original, () => storage);
  original.shifts.length = 0;

  const reloaded = loadPlan(() => storage);
  assert.deepEqual(reloaded, examplePlan());
  assert.equal(plannedMinutes(reloaded.shifts, 1, new Date(2026, 11, 28, 12)), 75);
  assert.equal(weeklyLimit(reloaded.employees[0]), 75);
  assert.deepEqual(staffingGaps(
    reloaded.shifts.filter(shift => shift.date === week),
    new Map(reloaded.staffingTargets).get(week)
  ), [
    { start: '09:00', end: '10:00', missing: 1 },
    { start: '10:00', end: '20:00', missing: 2 },
  ]);

  savePlan(original, () => storage);
  assert.equal(storage.values.size, 1);
  assert.deepEqual(loadPlan(() => storage), original);
});

test('afviser ugyldig JSON og manglende gemning', () => {
  const storage = memoryStorage();
  assert.throws(() => loadPlan(() => storage), /ingen gemt plan/);
  storage.setItem(planKey, '{');
  assert.throws(() => loadPlan(() => storage), /ugyldig JSON/);
});

const invalidCases = [
  ['forkert version', plan => { plan.version = '1'; }, /version/],
  ['forkerte felttyper', plan => { plan.employees = {}; }, /ugyldige data/],
  ['ugyldig uge', plan => { plan.week = '2026-12-29'; }, /ugyldige data/],
  ['ugyldig dato', plan => { plan.shifts[0].date = '2026-02-29'; }, /ugyldige data/],
  ['ugyldigt tidsinterval', plan => { plan.shifts[0].end = '09:05'; }, /tider/],
  ['dublerede medarbejder-id’er', plan => { plan.employees[1].id = 1; }, /ugyldige data/],
  ['dublerede vagter-id’er', plan => { plan.shifts[1].id = 1; }, /ugyldige data/],
  ['dublerede navne', plan => { plan.employees[1].name = 'fiktiv a'; }, /allerede i brug/],
  ['brudt vagthenvisning', plan => { plan.shifts[0].employeeId = 99; }, /eksisterende medarbejder/],
  ['brudt henvisning i utilgængelighed', plan => { plan.unavailable[0].employeeId = 99; },
    /eksisterende medarbejder/],
  ['ugyldig timegrænse', plan => { plan.employees[0].weeklyLimitMinutes = 0; }, /1–60/],
  ['overskredet timegrænse', plan => { plan.employees[0].weeklyLimitMinutes = 60; }, /timegrænse/],
  ['ugyldigt bemandingsmål', plan => { plan.staffingTargets[0][1] = '2'; }, /ugyldige data/],
  ['dubleret bemandingsmål', plan => { plan.staffingTargets.push([week, 1]); }, /ugyldige data/],
  ['vagt under utilgængelighed', plan => { plan.shifts[0].end = '09:15'; }, /utilgængelig/],
  ['overlappende vagter', plan => {
    Object.assign(plan.shifts[2], { date: week, start: '08:45', end: '09:00' });
  }, /overlapper/],
];

for (const [label, change, message] of invalidCases) {
  test(`afviser ${label}`, () => {
    const storage = memoryStorage();
    const plan = examplePlan();
    change(plan);
    storage.setItem(planKey, JSON.stringify(plan));
    assert.throws(() => loadPlan(() => storage), message);
  });
}

test('afviser planer over størrelsesgrænserne ved både gemning og hentning', () => {
  const storage = memoryStorage();
  const plan = examplePlan();
  savePlan(plan, () => storage);
  const stored = storage.getItem(planKey);
  for (const oversized of [
    { ...plan, employees: Array(51).fill(plan.employees[0]) },
    { ...plan, unavailable: Array(4998).fill(plan.unavailable[0]) },
  ]) {
    assert.throws(() => savePlan(oversized, () => storage), /højst/);
    assert.equal(storage.getItem(planKey), stored);
    const externalStorage = memoryStorage();
    externalStorage.setItem(planKey, JSON.stringify(oversized));
    assert.throws(() => loadPlan(() => externalStorage), /højst/);
  }
});

test('viser danske beskeder når lageradgang, læsning eller skrivning afvises', () => {
  const deny = () => { throw new Error('Afvist'); };
  const storage = { getItem: deny, setItem: deny };
  for (const getStorage of [deny, () => storage]) {
    assert.throws(() => savePlan(examplePlan(), getStorage), /kunne ikke gemmes/);
    assert.throws(() => loadPlan(getStorage), /kunne ikke læses/);
  }
});
