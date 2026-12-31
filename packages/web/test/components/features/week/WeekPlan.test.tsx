import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Mode } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { InboxReminder } from '#src/components/domain/inbox/InboxReminder.tsx';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { CLEANING, CLOCK, MEASURE, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { LETTER, PLAN, WEEK } from '#stories/sample-week.ts';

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
    checkedOn: '2027-01-04',
    carried: [],
  });
});

const LAST_WEEK = { ...PLAN, week: '2026-12-28' };

it.each([
  { pace: 'stopped', tasks: WEEK.tasks, finished: [], says: /^Last week didn’t go to plan/ },
  { pace: 'slower', tasks: WEEK.tasks, finished: [LETTER], says: /^Kept close to what fitted/ },
  {
    pace: 'finished',
    tasks: [MEASURE],
    finished: [LETTER, { ...PASSPORT, status: 'completed' as const }],
    says: /^You moved everything you planned/,
  },
])('starts from how last week went when it $pace', ({ tasks, finished, says }) => {
  const projects = tasks.includes(PASSPORT) ? WEEK.projects : [];
  const plan = LAST_WEEK;
  const data = { ...WEEK, tasks, finished, projects, plan };
  render(<WeekPlan data={data} clock={CLOCK} savePlan={vi.fn()} />);
  expect(screen.getByText(says)).toBeVisible();
});

it('says what can wait, and asks when the week looks too full', async () => {
  render(<WeekPlan data={WEEK} clock={CLOCK} freeDays={1} savePlan={vi.fn()} />);
  expect(screen.getByText(/^\d+ other things can wait\.$/)).toBeVisible();
  const tooMuch = 'This is more than the week seems to have room for. What could wait?';
  expect(screen.queryByText(tooMuch)).toBeNull();
  fill('Something else you’d like to do', SHELVES.id);
  await press('Add to the week');
  expect(screen.getByText(tooMuch)).toBeVisible();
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
