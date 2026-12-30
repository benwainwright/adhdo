import { expect, it } from 'bun:test';
import { capture, isInboxWaiting, LONGEST_CAPTURE } from '#src/index.ts';

const id = '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e';

it.each([
  { oldestAt: null, isWaiting: false },
  { oldestAt: '2027-01-03T00:30:00.000Z', isWaiting: false },
  { oldestAt: '2027-01-02T23:30:00.000Z', isWaiting: true },
])('mentions an inbox last sorted before $oldestAt: $isWaiting', ({ oldestAt, isWaiting }) => {
  const clock = { now: new Date('2027-01-04T08:00:00Z'), timeZone: 'Europe/London' };
  expect(isInboxWaiting(oldestAt, clock)).toBe(isWaiting);
});

it('needs nothing but the text, without the space around it', () => {
  expect(capture.parse({ id, text: '  book dentist ' })).toEqual({ id, text: 'book dentist' });
});

it.each([
  { id, text: ' ' },
  { id, text: 'x'.repeat(LONGEST_CAPTURE + 1) },
  { id: 'nonsense', text: 'book dentist' },
])('refuses to capture %o', (body) => {
  expect(capture.safeParse(body).success).toBe(false);
});
