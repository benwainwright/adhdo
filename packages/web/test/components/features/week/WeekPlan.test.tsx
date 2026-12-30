import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Mode } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { InboxReminder } from '#src/components/domain/inbox/InboxReminder.tsx';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { CLEANING, CLOCK, MEASURE, SHELVES } from '#stories/sample-data.ts';
import { PLAN, WEEK } from '#stories/sample-week.ts';

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

const fill = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

it('approves an adjusted proposal', async () => {
  const savePlan = vi.fn(() => Promise.resolve('saved' as const));
  render(<WeekPlan data={WEEK} clock={CLOCK} savePlan={savePlan} />);
  expect(screen.getByRole('heading', { name: 'The week from Mon 4 Jan' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
  await press('Leave out: Renew passport');
  fill('Something else you’d like to do', SHELVES.id);
  await press('Add to the week');
  fill('Anything worth remembering about last week? (optional)', 'Slept better');
  await press('Save this plan');
  expect(savePlan).toHaveBeenCalledWith({
    week: '2027-01-04',
    mode: 'steady',
    objectives: expect.arrayContaining([
      { kind: 'task', id: MEASURE.id },
      { kind: 'responsibility', id: CLEANING.id },
      { kind: 'project', id: SHELVES.id },
    ]) as unknown,
    reflection: 'Slept better',
  });
});

it('says when a plan was kept small to fit the calendar', () => {
  render(<WeekPlan data={WEEK} clock={CLOCK} freeDays={0} savePlan={vi.fn()} />);
  expect(screen.getByText(/^Kept small, to fit the free time/)).toBeVisible();
  expect(screen.getByText('Nothing planned. An empty week is fine too.')).toBeVisible();
});

it('has nothing to add, and no reminder, when there is nothing waiting', () => {
  const data = { tasks: [], finished: [], projects: [], responsibilities: [], plan: null };
  render(
    <>
      <WeekPlan data={data} clock={CLOCK} savePlan={vi.fn()} />
      <InboxReminder count={0} />
    </>,
  );
  expect(screen.getByText('Nothing planned. An empty week is fine too.')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Add to the week' })).toBeNull();
  expect(screen.queryByRole('region', { name: 'Still in your inbox' })).toBeNull();
});

it.each<{ mode: Mode; text: RegExp }>([
  { mode: 'recovery', text: /recovering/ },
  { mode: 'steady', text: /steady/ },
  { mode: 'momentum', text: /on a roll/ },
])('describes a $mode week', ({ mode, text }) => {
  const plan = { ...PLAN, mode, objectives: [] };
  render(<WeekPlan data={{ ...WEEK, plan }} clock={CLOCK} savePlan={vi.fn()} />);
  expect(screen.getByText(text)).toBeVisible();
  expect(screen.getByText('Nothing planned, on purpose.')).toBeVisible();
});
