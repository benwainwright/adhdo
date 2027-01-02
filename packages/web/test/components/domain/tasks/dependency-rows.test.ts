import { MOST_DEPENDENCIES } from '@starter/core';
import { expect, it } from 'bun:test';
import {
  listDependencyRows,
  updateDependency,
} from '#src/components/domain/tasks/TaskForm/dependency-rows.ts';
import { GARDEN, PASSPORT, TAX } from '#stories/sample-data.ts';

const NOTHING = { value: '', label: 'Nothing' };
const PASSPORT_OPTION = { value: PASSPORT.id, label: 'Renew passport' };
const TAX_OPTION = { value: TAX.id, label: 'File tax return' };
const tasks = [PASSPORT, TAX];

it('starts with one row, offering every task but itself', () => {
  expect(listDependencyRows({ taskId: PASSPORT.id, dependsOn: [], tasks })).toEqual([
    { value: '', label: 'Only after', options: [NOTHING, TAX_OPTION] },
  ]);
});

it('offers another row for as long as there are tasks left', () => {
  const rows = listDependencyRows({ taskId: '', dependsOn: [TAX.id], tasks });
  expect(rows).toEqual([
    { value: TAX.id, label: 'Only after', options: [NOTHING, PASSPORT_OPTION, TAX_OPTION] },
    { value: '', label: 'And after (2)', options: [NOTHING, PASSPORT_OPTION] },
  ]);
  const all = listDependencyRows({ taskId: '', dependsOn: [TAX.id, PASSPORT.id], tasks });
  expect(all.map(({ value }) => value)).toEqual([TAX.id, PASSPORT.id]);
});

it('leaves out tasks that are already waiting for this one', () => {
  const later = { ...TAX, dependsOn: [PASSPORT.id] };
  const given = { taskId: PASSPORT.id, dependsOn: [], tasks: [PASSPORT, later, GARDEN] };
  const [row] = listDependencyRows(given);
  expect(row?.options.map(({ value }) => value)).toEqual(['', GARDEN.id]);
});

it('hides finished tasks, and stops at the most allowed', () => {
  const finished = Array.from({ length: MOST_DEPENDENCIES - 1 }, (_each, index) => String(index));
  const few = listDependencyRows({ taskId: '', dependsOn: finished, tasks });
  expect(few.map(({ value }) => value)).toEqual(['']);
  const full = listDependencyRows({ taskId: '', dependsOn: [...finished, TAX.id], tasks });
  expect(full.map(({ value }) => value)).toEqual([TAX.id]);
});

it('adds, swaps and removes a task', () => {
  expect(updateDependency(['a'], { from: '', to: 'b' })).toEqual(['a', 'b']);
  expect(updateDependency(['a', 'b'], { from: 'a', to: 'c' })).toEqual(['c', 'b']);
  expect(updateDependency(['a', 'b'], { from: 'a', to: '' })).toEqual(['b']);
});
