import { expect, it } from 'bun:test';
import { describeNeed, describeWait } from '#src/components/domain/tasks/describe-dependencies.ts';
import { CLOCK, GARDEN, PASSPORT, PLUMBER, TAX } from '#stories/sample-data.ts';

const tasks = [PASSPORT, TAX, PLUMBER];

it.each([
  { dependsOn: [], text: '' },
  { dependsOn: [GARDEN.id], text: '' },
  { dependsOn: [TAX.id], text: 'After “File tax return”' },
  { dependsOn: [TAX.id, PLUMBER.id], text: 'After “File tax return” and 1 more' },
])('describes what a task is waiting for as "$text"', ({ dependsOn, text }) => {
  expect(describeWait({ ...PASSPORT, dependsOn: [...dependsOn] }, tasks)).toBe(text);
});

it('names the deadline that needs a task', () => {
  const held = { ...TAX, dependsOn: [PASSPORT.id] };
  expect(describeNeed(PASSPORT, { tasks: [PASSPORT, held], clock: CLOCK })).toBe(
    'Needed for “File tax return”. Deadline Sun 31 Jan, 23:59',
  );
  expect(describeNeed(PASSPORT, { tasks, clock: CLOCK })).toBe('');
});
