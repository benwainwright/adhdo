import { expect, it } from 'bun:test';
import {
  addDays,
  findDeadlineRisks,
  findNextStep,
  isWorthStarting,
  type Task,
} from '#src/index.ts';
import { CLOCK, makeTask, TODAY } from '#test/support/make-work.ts';

it('asks for a first step only when there is something to start and none is waiting', () => {
  const big = makeTask('talk', { dueDate: '2027-01-10' });
  const step = makeTask('outline', { parentId: 'talk' });
  const finished = { ...step, status: 'completed' as const };
  expect(isWorthStarting(big, [big, finished])).toBe(true);
  expect(isWorthStarting(big, [big, step])).toBe(false);
  expect(isWorthStarting({ ...big, estimateMinutes: 10 }, [])).toBe(false);
  expect(isWorthStarting({ ...big, status: 'waiting' }, [])).toBe(false);
  expect(findNextStep(big, [finished, step])).toBe(step);
});

const findIds = (tasks: readonly Task[], fullDays?: readonly string[]) =>
  findDeadlineRisks({ tasks, ...(fullDays && { fullDays }) }, CLOCK).map(({ id }) => id);

it.each([
  { name: 'a quick task', details: { estimateMinutes: 30 }, notice: 3 },
  { name: 'a task of unknown size', details: {}, notice: 7 },
  { name: 'an hour’s work', details: { estimateMinutes: 60 }, notice: 7 },
  { name: 'a long task', details: { estimateMinutes: 121 }, notice: 14 },
  {
    name: 'a draining task',
    details: { estimateMinutes: 10, effort: 'high' as const },
    notice: 14,
  },
])('warns about $name $notice days ahead', ({ details, notice }) => {
  const soon = makeTask('soon', { ...details, dueDate: addDays(TODAY, notice) });
  const later = makeTask('later', { ...details, dueDate: addDays(TODAY, notice + 1) });
  expect(findIds([later, soon])).toEqual(['soon']);
});

it('warns earlier when the days before it are full, even for a paused project', () => {
  const dueDate = addDays(TODAY, 9);
  const tasks = [makeTask('talk', { dueDate, projectId: 'paused' })];
  const full = [addDays(TODAY, 2), addDays(TODAY, 3)];
  expect(findIds(tasks, full.slice(1))).toEqual([]);
  expect(findIds(tasks, full)).toEqual(['talk']);
  expect(findIds(tasks, [addDays(TODAY, -1), addDays(dueDate, 1)])).toEqual([]);
});

it('never hides a real deadline behind a pause, a deferral or waiting', () => {
  const dueDate = '2027-01-05';
  const tasks = [
    makeTask('hoped', { hopedUntil: '2027-01-01' }),
    makeTask('done', { dueDate, status: 'completed' }),
    makeTask('let go', { dueDate, status: 'archived' }),
    makeTask('waiting', { dueDate, status: 'waiting' }),
    makeTask('deferred', { dueDate, deferredUntil: '2027-02-01', projectId: 'paused' }),
    makeTask('missed', { dueDate: '2027-01-01' }),
  ];
  expect(findIds(tasks)).toEqual(['missed', 'waiting', 'deferred']);
});
