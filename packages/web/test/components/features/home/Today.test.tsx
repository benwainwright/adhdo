import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { MemoryRouter } from 'react-router';
import { Today } from '#src/components/features/home/Today/Today.tsx';
import type { TodayData } from '#src/components/features/home/Today/today-actions.ts';
import { DINNER } from '#stories/sample-calendar.ts';
import { CLEANING, GARDEN, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { MEDIUM, TODAY, WORK } from '#stories/sample-today.ts';

const succeed = () => Promise.resolve('saved' as const);
const NOTHING = {
  tasks: [],
  finished: [],
  projects: [],
  responsibilities: [],
  checkIn: MEDIUM,
};

const renderToday = (data: Partial<TodayData>) => {
  const tasks = {
    update: vi.fn(succeed),
    save: vi.fn(succeed),
    split: vi.fn(succeed),
    start: vi.fn(succeed),
    add: vi.fn(succeed),
  };
  const responsibilities = { update: vi.fn(succeed), complete: vi.fn(succeed) };
  const session = { ...TODAY.session, reject: vi.fn() };
  const { projects, plans } = TODAY.actions;
  const actions = { tasks, projects, plans, responsibilities, answer: vi.fn(succeed) };
  const state = { kind: 'ready' as const, data: { ...NOTHING, ...data } };
  render(<Today {...TODAY} state={state} session={session} actions={actions} />);
  return { ...actions, session };
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

const fill = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

it('asks about energy each day before suggesting anything', async () => {
  const { answer } = renderToday({ ...WORK, checkIn: { ...MEDIUM, on: '2027-01-03' } });
  expect(screen.queryByRole('region', { name: 'What might fit' })).toBeNull();
  const deadlines = screen.getByRole('region', { name: 'Real deadlines' });
  expect(within(deadlines).getByText('File tax return')).toBeVisible();
  fill('Time you’d like to spend', '30');
  await press('Low');
  expect(answer).toHaveBeenCalledWith({ energy: 'low', minutes: 30, on: '2027-01-04' });
});

it('asks about energy before anything else, even after a break', () => {
  const state = { kind: 'ready' as const, data: { ...WORK, checkIn: null } };
  const welcome = { isWelcoming: true, close: vi.fn() };
  render(<Today {...TODAY} state={state} welcome={welcome} />, { wrapper: MemoryRouter });
  const names = screen.getAllByRole('region').map((region) => region.getAttribute('aria-label'));
  expect(names.slice(0, 3)).toEqual(['Your energy', 'Welcome back', 'Real deadlines']);
});

it('says that very little is enough on a long day', () => {
  const availability = { kind: 'free' as const, minutes: 180 };
  render(<Today {...TODAY} availability={availability} isLongDay />);
  const calendar = screen.getByRole('region', { name: 'Your calendar' });
  expect(calendar).toHaveTextContent(/It’s a long day\. One small thing is plenty/);
});

it('picks a small week for someone coming back', async () => {
  const save = vi.fn(succeed);
  const state = { kind: 'ready' as const, data: WORK };
  const welcome = { isWelcoming: true, close: vi.fn() };
  const actions = { ...TODAY.actions, plans: { ...TODAY.actions.plans, save } };
  render(<Today {...TODAY} {...{ state, welcome, actions }} />, { wrapper: MemoryRouter });
  await press('Pick a couple of small things for me');
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({ week: '2027-01-04', mode: 'recovery', checkedOn: '2027-01-04' }),
  );
});

it('offers to pick nothing when there is nothing to pick', () => {
  const state = { kind: 'ready' as const, data: NOTHING };
  const welcome = { isWelcoming: true, close: vi.fn() };
  render(<Today {...TODAY} {...{ state, welcome }} />, { wrapper: MemoryRouter });
  expect(screen.getByRole('button', { name: 'Just carry on' })).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Pick a couple/ })).toBeNull();
});

it.each([
  { when: 'once suggestions are showing', checkIn: MEDIUM, mentions: 1 },
  { when: 'never before the check-in', checkIn: null, mentions: 0 },
  { when: 'never on a rest day', checkIn: { ...MEDIUM, energy: 'rest' as const }, mentions: 0 },
])('mentions a waiting inbox $when', ({ checkIn, mentions }) => {
  const state = { kind: 'ready' as const, data: { ...WORK, checkIn } };
  render(<Today {...TODAY} state={state} inboxCount={4} />, { wrapper: MemoryRouter });
  expect(screen.queryAllByRole('region', { name: 'Still in your inbox' })).toHaveLength(mentions);
});

it('suggests nothing on a rest day', () => {
  renderToday({ ...WORK, checkIn: { ...MEDIUM, energy: 'rest' } });
  expect(screen.getByText('You’re resting today. That counts.')).toBeVisible();
  expect(screen.queryByRole('region', { name: 'What might fit' })).toBeNull();
});

it('leaves a day kept for rest alone until asked, apart from real deadlines', async () => {
  const state = { kind: 'ready' as const, data: WORK };
  render(<Today {...TODAY} state={state} availability={{ kind: 'rest' }} />);
  expect(screen.getByText('You’ve kept today for rest. Nothing needs doing.')).toBeVisible();
  expect(screen.getByText('File tax return')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Low' })).toBeNull();
  await press('I’d like to do something');
  expect(screen.getByRole('button', { name: 'Low' })).toBeVisible();
});

it('admits when it couldn’t check the calendar', () => {
  const state = { kind: 'ready' as const, data: WORK };
  render(<Today {...TODAY} state={state} availability={{ kind: 'unknown' }} />);
  expect(screen.getByText(/couldn’t check your calendar/)).toBeVisible();
  expect(screen.getByRole('button', { name: 'Low' })).toBeVisible();
});

it('shows what’s in the calendar, and suggests only what fits around it', () => {
  const long = { ...PASSPORT, id: 'long', title: 'Sort the loft', estimateMinutes: 60 };
  const state = { kind: 'ready' as const, data: { ...NOTHING, tasks: [long, PASSPORT] } };
  const free = { availability: { kind: 'free' as const, minutes: 50 }, commitments: [DINNER] };
  render(<Today {...TODAY} {...free} state={state} />);
  const calendar = within(screen.getByRole('list', { name: 'Already in your calendar' }));
  expect(calendar.getByRole('listitem')).toHaveTextContent(/^19:00 to 21:00.*Dinner with Sam$/);
  expect(screen.getByText('Around 30 min looks free.')).toBeVisible();
  expect(screen.getByText('Renew passport')).toBeVisible();
  expect(screen.queryByText('Sort the loft')).toBeNull();
});

it('suggests an old task without also asking about it', () => {
  renderToday({ tasks: [{ ...PASSPORT, consideredAt: '2026-10-01T12:00:00.000Z' }] });
  expect(screen.getByRole('button', { name: 'Done: Renew passport' })).toBeVisible();
  expect(screen.queryByRole('region', { name: 'Worth a second look' })).toBeNull();
});

it('acts on a suggested task', async () => {
  const { tasks, session } = renderToday({ tasks: [PASSPORT] });
  await press('Done: Renew passport');
  expect(tasks.update).toHaveBeenLastCalledWith(PASSPORT, { kind: 'complete' });
  await press('Show another: Renew passport');
  expect(session.reject).toHaveBeenCalledWith(PASSPORT.id);
  expect(screen.queryByRole('button', { name: 'Do later: Renew passport' })).toBeNull();
  await press('More: Renew passport');
  await press('Do later: Renew passport');
  await press('Tomorrow');
  const delay = { kind: 'defer', until: '2027-01-05' };
  expect(tasks.update).toHaveBeenLastCalledWith(PASSPORT, delay);
  await press('More: Renew passport');
  await press('Break into steps: Renew passport');
  fill('Small steps, one on each line', 'Find the form');
  await press('Save steps');
  expect(tasks.split).toHaveBeenCalledWith(PASSPORT, ['Find the form']);
});

it.each([
  { what: 'a suggested task', task: PASSPORT },
  {
    what: 'a task that’s too big to suggest',
    task: { ...PASSPORT, effort: 'high' as const, estimateMinutes: 240 },
  },
])('edits, sets aside or deletes $what', async ({ task }) => {
  const { tasks } = renderToday({ tasks: [task] });
  await press('More: Renew passport');
  await press('Waiting on someone: Renew passport');
  expect(tasks.update).toHaveBeenLastCalledWith(task, { kind: 'wait' });
  await press('More: Renew passport');
  await press('Delete: Renew passport');
  expect(tasks.update).toHaveBeenLastCalledWith(task, { kind: 'archive' });
  await press('More: Renew passport');
  await press('Edit: Renew passport');
  fill('Title', 'Renew both passports');
  await press('Save');
  const changed = expect.objectContaining({ title: 'Renew both passports' }) as unknown;
  expect(tasks.save).toHaveBeenCalledWith(task, changed);
});

it('has nothing to bring back once a task’s day has come', async () => {
  renderToday({ tasks: [{ ...PASSPORT, deferredUntil: '2027-01-04' }] });
  await press('More: Renew passport');
  expect(screen.queryByRole('button', { name: 'Bring back now: Renew passport' })).toBeNull();
});

it('opens what a suggestion’s priority score is made up of', async () => {
  renderToday({ tasks: [PASSPORT] });
  await press('More: Renew passport');
  await press('Priority score: Renew passport');
  expect(screen.getByRole('region', { name: 'Priority score for Renew passport' })).toBeVisible();
});

it('asks only for a first step towards what felt too big', async () => {
  const big = { ...PASSPORT, effort: 'high' as const, obstacle: 'too-big' as const };
  const { tasks } = renderToday({ tasks: [big], checkIn: { ...MEDIUM, energy: 'low' } });
  await press('Add a first step: Renew passport');
  fill('What’s a 10-minute first step?', 'Find the old one');
  await press('Save step');
  expect(tasks.start).toHaveBeenCalledWith(big, 'Find the old one');
});

it('acts on a suggested responsibility', async () => {
  const { responsibilities } = renderToday({ responsibilities: [CLEANING] });
  await press('More: Clean the bathroom');
  await press('Do later: Clean the bathroom');
  await press('Tomorrow');
  const delay = { kind: 'defer', until: '2027-01-05' };
  expect(responsibilities.update).toHaveBeenCalledWith(CLEANING, delay);
  await press('More: Clean the bathroom');
  await press('Skip this time: Clean the bathroom');
  const skip = { kind: 'defer', until: '2027-01-11' };
  expect(responsibilities.update).toHaveBeenLastCalledWith(CLEANING, skip);
  await press('Done: Clean the bathroom');
  expect(responsibilities.complete).toHaveBeenCalledWith(CLEANING, '2027-01-04');
});

const renderReminded = (checkIn: TodayData['checkIn']) => {
  const reminded = { id: PASSPORT.id, close: vi.fn() };
  const session = { ...TODAY.session, reject: vi.fn(), finish: vi.fn() };
  const state = { kind: 'ready' as const, data: { ...NOTHING, tasks: [PASSPORT], checkIn } };
  render(<Today {...TODAY} {...{ state, session, reminded }} />);
  return { reminded, session };
};

it('opens on what a reminder suggested, and mentions it only there', async () => {
  const { reminded, session } = renderReminded(MEDIUM);
  const card = within(screen.getByRole('region', { name: 'From your reminder' }));
  expect(card.getByText('Renew passport')).toBeVisible();
  expect(screen.getAllByText('Renew passport')).toHaveLength(1);
  await press('Show another: Renew passport');
  expect(session.reject).toHaveBeenCalledWith(PASSPORT.id);
  expect(reminded.close).toHaveBeenCalledTimes(1);
  await press('Done: Renew passport');
  expect(reminded.close).toHaveBeenCalledTimes(2);
  const moment = { on: MEDIUM.on, checkInId: MEDIUM.id };
  expect(session.finish).toHaveBeenCalledWith(moment, { id: PASSPORT.id, minutes: 0 });
});

it('shows what a reminder suggested before asking about energy, but not to someone resting', async () => {
  const { reminded, session } = renderReminded(null);
  expect(screen.getByText('Renew passport')).toBeVisible();
  await press('Done: Renew passport');
  expect(reminded.close).toHaveBeenCalledTimes(1);
  expect(session.finish).not.toHaveBeenCalled();
  cleanup();
  renderReminded({ ...MEDIUM, energy: 'rest' });
  expect(screen.queryByText('Renew passport')).toBeNull();
});

it('stops at what was finished until asked for more', async () => {
  const memory = {
    on: MEDIUM.on,
    total: 1,
    askedFor: null,
    checkInId: MEDIUM.id,
    ids: [],
    finished: [{ id: 'bins', minutes: 10 }],
  };
  const session = { ...TODAY.session, recall: () => memory, addMore: vi.fn() };
  const state = { kind: 'ready' as const, data: { ...NOTHING, tasks: [PASSPORT] } };
  render(<Today {...TODAY} state={state} session={session} />);
  expect(screen.getByText('That’s all of these done. Stop here, or ask for more.')).toBeVisible();
  expect(screen.queryByText('Renew passport')).toBeNull();
  await press('Suggest more');
  const moment = { on: MEDIUM.on, checkInId: MEDIUM.id };
  expect(session.addMore).toHaveBeenCalledWith(moment, 3);
});

it('asks for a project’s next step', async () => {
  const { tasks } = renderToday({ projects: [SHELVES] });
  await press('Add a step: Build shelves');
  fill('Title', 'Buy brackets');
  await press('Save step');
  const step = { title: 'Buy brackets', projectId: SHELVES.id };
  expect(tasks.add).toHaveBeenCalledWith(expect.objectContaining(step));
});

it('offers to break down what doesn’t fit', async () => {
  const big = { ...GARDEN, deferredUntil: null, effort: 'high' as const };
  const { tasks } = renderToday({ tasks: [big] });
  expect(screen.getByText('Nothing here fits right now, and that’s fine.')).toBeVisible();
  await press('Break into steps: Plan the garden');
  fill('Small steps, one on each line', 'Sketch the beds');
  await press('Save steps');
  expect(tasks.split).toHaveBeenCalledWith(big, ['Sketch the beds']);
});
