import { expect, it } from 'bun:test';
import { hasMissedDeadline, inboxOutcome, newTask, taskChange, taskDetails } from '#src/index.ts';

const id = '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e';

it('needs nothing but a title, and never makes up a deadline', () => {
  expect(newTask.parse({ id, title: ' Book dentist ' })).toEqual({
    id,
    title: 'Book dentist',
    notes: '',
    projectId: null,
    dueDate: null,
    dueTime: null,
    hopedFrom: null,
    hopedUntil: null,
    allowedDays: [],
    estimateMinutes: null,
    effort: 'unknown',
    importance: 'normal',
    dependsOn: [],
  });
});

it.each([
  { title: ' ' },
  { title: 'Book dentist', dueTime: '09:00' },
  { title: 'Book dentist', dueDate: '2027-02-30' },
  { title: 'Book dentist', dueDate: '2027-01-04', dueTime: '25:00' },
  { title: 'Book dentist', hopedFrom: '2027-01-05', hopedUntil: '2027-01-04' },
  { title: 'Book dentist', estimateMinutes: 0 },
])('refuses the details %o', (details) => {
  expect(taskDetails.safeParse(details).success).toBe(false);
});

it.each([
  { hopedFrom: '2027-01-04' },
  { hopedUntil: '2027-01-04' },
  { hopedFrom: '2027-01-04', hopedUntil: '2027-01-04' },
  { dueDate: '2027-01-04', dueTime: '09:00' },
])('accepts the timing %o', (timing) => {
  expect(taskDetails.parse({ title: 'Book dentist', ...timing })).toMatchObject(timing);
});

it('only counts a genuine deadline as missed', () => {
  const at = { now: new Date('2027-01-05T10:00:00Z'), timeZone: 'Europe/London' };
  const noDeadline = taskDetails.parse({ title: 'Read', hopedUntil: '2027-01-01' });
  expect(hasMissedDeadline(noDeadline, at)).toBe(false);
  expect(hasMissedDeadline({ dueDate: '2027-01-04', dueTime: null }, at)).toBe(true);
  expect(hasMissedDeadline({ dueDate: '2027-01-05', dueTime: null }, at)).toBe(false);
  expect(hasMissedDeadline({ dueDate: '2027-01-05', dueTime: '09:59' }, at)).toBe(true);
  expect(hasMissedDeadline({ dueDate: '2027-01-05', dueTime: '10:01' }, at)).toBe(false);
});

it('describes what can happen to a task and to something in the inbox', () => {
  expect(taskChange.parse({ kind: 'defer', until: '2027-01-05' })).toEqual({
    kind: 'defer',
    until: '2027-01-05',
  });
  expect(taskChange.safeParse({ kind: 'defer', until: 'later' }).success).toBe(false);
  expect(inboxOutcome.parse({ kind: 'note' })).toEqual({ kind: 'note' });
  expect(inboxOutcome.safeParse({ kind: 'task' }).success).toBe(false);
});
