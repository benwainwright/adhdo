import { render, screen } from '@testing-library/react';
import type { WeekRoom as Room } from '@starter/core';
import { expect, it } from 'bun:test';
import { WeekRoom } from '#src/components/features/week/WeekRoom/WeekRoom.tsx';
import { DINNER } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';
import { NO_ROOM_KNOWN, OPEN_WEEK } from '#stories/sample-room.ts';

const [MONDAY, TUESDAY] = ['2027-01-04', '2027-01-05'] as const;

const CASES: { room: Partial<Room>; text: string }[] = [
  {
    room: { openDays: [] },
    text: 'The rest of this week looks full. A tiny plan, or none, is fine.',
  },
  { room: { openDays: [MONDAY] }, text: 'One day up to Sunday still has some free time.' },
  { room: {}, text: '6 days up to Sunday still have some free time.' },
  { room: { longDays: [MONDAY] }, text: 'Monday looks long, so it only counts for half.' },
  {
    room: { longDays: [MONDAY, TUESDAY] },
    text: 'Monday and Tuesday look long, so they only count for half.',
  },
  {
    room: { tiringDays: [MONDAY] },
    text: 'You’re often low on energy on Monday, so that only counts for half.',
  },
  {
    room: { knowledge: 'none', tiringDays: [MONDAY, TUESDAY] },
    text: 'You’re often low on energy on Monday and Tuesday, so those only count for half.',
  },
  { room: { eveningsOff: 1 }, text: 'One evening is kept free for you.' },
  { room: {}, text: '2 evenings are kept free for you.' },
  {
    room: { knowledge: 'stale' },
    text: 'I couldn’t check your calendar, so I don’t know how busy this week is.',
  },
];

it.each(CASES)('says “$text”', ({ room, text }) => {
  render(<WeekRoom room={{ ...OPEN_WEEK, ...room }} commitments={[DINNER]} clock={CLOCK} />);
  expect(screen.getByText(text)).toBeVisible();
  expect(screen.getByRole('listitem')).toHaveTextContent(
    /^Today.*Dinner with Sam.*19:00 to 21:00$/,
  );
});

it('leaves out evenings when none are kept', () => {
  render(<WeekRoom room={{ ...OPEN_WEEK, eveningsOff: 0 }} commitments={[]} clock={CLOCK} />);
  expect(screen.queryByText(/kept free/)).toBeNull();
});

it('says nothing without a calendar or a pattern', () => {
  render(<WeekRoom room={NO_ROOM_KNOWN} commitments={[]} clock={CLOCK} />);
  expect(screen.queryByRole('region')).toBeNull();
});
