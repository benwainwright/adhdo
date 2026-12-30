import { render, screen } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { WeekCalendar } from '#src/components/features/week/WeekCalendar.tsx';
import { DINNER } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';

it.each([
  { freeDays: 0, text: 'The rest of this week looks full. A tiny plan, or none, is fine.' },
  { freeDays: 1, text: 'One day up to Sunday still has some free time.' },
  { freeDays: 4, text: '4 days up to Sunday still have some free time.' },
])('says how much of the week is free with $freeDays days', ({ freeDays, text }) => {
  render(<WeekCalendar freeDays={freeDays} commitments={[DINNER]} clock={CLOCK} />);
  expect(screen.getByText(text)).toBeVisible();
  expect(screen.getByRole('listitem')).toHaveTextContent(
    /^Today.*Dinner with Sam.*19:00 to 21:00$/,
  );
});

it('says nothing without a calendar', () => {
  render(<WeekCalendar freeDays={undefined} commitments={[]} clock={CLOCK} />);
  expect(screen.queryByRole('region')).toBeNull();
});
