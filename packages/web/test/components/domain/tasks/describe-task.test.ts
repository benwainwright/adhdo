import { expect, it } from 'bun:test';
import { describeDeadline, describeTask } from '#src/components/domain/tasks/describe-task.ts';
import { WEEKEND, WORKING_DAYS } from '#src/lib/weekdays.ts';
import { CLOCK, GARDEN, PASSPORT, TAX } from '#stories/sample-data.ts';

it.each([
  { due: PASSPORT, text: '' },
  { due: TAX, text: 'Deadline Sun 31 Jan, 23:59' },
  { due: { dueDate: '2027-01-02', dueTime: null }, text: 'Deadline was Sat 2 Jan' },
])('describes the deadline as "$text"', ({ due, text }) => {
  expect(describeDeadline(due, CLOCK)).toBe(text);
});

const PLAIN = { ...PASSPORT, estimateMinutes: null, effort: 'unknown' } as const;

it.each<{ task: Parameters<typeof describeTask>[0]; text: string }>([
  { task: PLAIN, text: '' },
  { task: PASSPORT, text: 'about 20 min, low energy' },
  { task: { ...PLAIN, deferredUntil: GARDEN.deferredUntil }, text: 'resting until Mon 1 Mar' },
  { task: { ...PLAIN, deferredUntil: '2027-01-04' }, text: '' },
  { task: { ...PLAIN, hopedUntil: '2027-01-03' }, text: '' },
  { task: { ...PLAIN, hopedUntil: '2027-01-08' }, text: 'hoping for around Fri 8 Jan' },
  { task: { ...PLAIN, hopedFrom: '2027-01-08' }, text: 'not before Fri 8 Jan' },
  { task: { ...PLAIN, hopedFrom: '2027-01-04' }, text: '' },
  { task: { ...PLAIN, allowedDays: [...WORKING_DAYS] }, text: 'weekdays only' },
  { task: { ...PLAIN, allowedDays: [...WEEKEND] }, text: 'weekends only' },
  {
    task: { ...PLAIN, allowedDays: ['sunday', 'monday'] },
    text: 'only on Monday and Sunday',
  },
  {
    task: { ...PLAIN, hopedFrom: '2027-01-08', hopedUntil: '2027-01-08' },
    text: 'hoping for Fri 8 Jan',
  },
  {
    task: { ...PLAIN, hopedFrom: '2027-01-01', hopedUntil: '2027-01-08' },
    text: 'hoping for Fri 1 Jan to Fri 8 Jan',
  },
])('describes a task as "$text"', ({ task, text }) => {
  expect(describeTask(task, CLOCK)).toBe(text);
});
