import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Clock, WeekRecord } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { WeekCheckIn } from '#src/components/domain/week/WeekCheckIn/WeekCheckIn.tsx';
import { CLOCK, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { FRIDAY, LETTER, PLAN, WEDNESDAY, WEEK } from '#stories/sample-week.ts';

const renderCheckIn = (clock: Clock, record: Partial<WeekRecord>) => {
  const update = vi.fn(() => Promise.resolve('saved' as const));
  render(<WeekCheckIn record={{ ...WEEK, plan: PLAN, ...record }} clock={clock} update={update} />);
  return update;
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

it('says nothing before the middle of the week', () => {
  renderCheckIn(CLOCK, {});
  expect(screen.queryByRole('region')).toBeNull();
});

it('asks how the week is going, and leaves it alone when it is fine', async () => {
  const update = renderCheckIn(WEDNESDAY, {});
  expect(
    screen.getByText(/^1 of 3 are done or moving\. Still in it: Renew passport/),
  ).toBeVisible();
  await press('Going fine');
  expect(update).toHaveBeenCalledWith(
    { ...PLAN, checkedOn: '2027-01-06' },
    { previous: PLAN, done: 'Good. Carry on as you are.' },
  );
});

it('makes the rest of the week smaller', async () => {
  const objectives = [
    { kind: 'task' as const, id: LETTER.id },
    { kind: 'project' as const, id: SHELVES.id },
  ];
  const plan = { ...PLAN, objectives };
  const update = renderCheckIn(WEDNESDAY, { plan });
  await press('Make it smaller');
  expect(update).toHaveBeenCalledWith(
    { ...plan, objectives: objectives.slice(0, 1), checkedOn: '2027-01-06' },
    { previous: plan, done: 'Smaller now. What came out can wait for another week.' },
  );
});

it('adds one more thing for someone with room', async () => {
  const update = renderCheckIn(WEDNESDAY, {});
  await press('I’ve room for more');
  expect(update).toHaveBeenCalledWith(
    expect.objectContaining({
      objectives: [...PLAN.objectives, expect.objectContaining({})] as unknown,
    }),
    { previous: PLAN, done: expect.stringMatching(/is in your week now\.$/) as unknown },
  );
});

it.each([
  { what: 'nothing', finished: [], tasks: WEEK.tasks, says: /^Nothing’s moved yet/ },
  {
    what: 'everything',
    finished: [LETTER, { ...PASSPORT, status: 'completed' as const }],
    tasks: [],
    says: 'Everything you planned is done or moving.',
  },
])('is kind when $what has moved', ({ finished, tasks, says }) => {
  renderCheckIn(WEDNESDAY, { finished, tasks, projects: [] });
  expect(screen.getByText(says)).toBeVisible();
});

it('looks back on the week, and carries on only what is chosen', async () => {
  const update = renderCheckIn(FRIDAY, {});
  expect(screen.getByText('You moved these along: Post the letter.')).toBeVisible();
  await userEvent.click(screen.getByLabelText('Build shelves'));
  await press('That’s the week');
  expect(update).toHaveBeenCalledWith(
    { ...PLAN, checkedOn: '2027-01-08', carried: [SHELVES.id] },
    { previous: PLAN, done: expect.stringContaining('We’ll start from those') as unknown },
  );
});

it('has nothing to carry on when everything is done', () => {
  const plan = { ...PLAN, objectives: [{ kind: 'task' as const, id: LETTER.id }] };
  renderCheckIn(FRIDAY, { plan });
  expect(screen.queryByRole('group', { name: /carry any of these on/ })).toBeNull();
});

it('does not mind a week where nothing moved', () => {
  renderCheckIn(FRIDAY, { finished: [] });
  expect(screen.getByText(/^It was a quiet one\./)).toBeVisible();
});
