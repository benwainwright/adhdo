import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { ResponsibilityList } from '#src/components/features/responsibilities/ResponsibilityList/ResponsibilityList.tsx';
import { CLEANING, CLOCK, PLANTS } from '#stories/sample-data.ts';

const succeed = () => Promise.resolve('saved' as const);

const renderList = (responsibility = CLEANING) => {
  const actions = { update: vi.fn(succeed), complete: vi.fn(succeed), save: vi.fn(succeed) };
  const add = vi.fn(succeed);
  const properties = { notice: { text: '' }, clock: CLOCK, actions, add, retry: vi.fn() };
  render(<ResponsibilityList {...properties} state={{ kind: 'ready', data: [responsibility] }} />);
  return { actions, add };
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

const fill = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

it('adds a responsibility', async () => {
  const { add } = renderList();
  await press('New responsibility');
  fill('Title', 'Mop the floor');
  fill('Roughly how many days between times', '14');
  fill('When you last did it (optional)', '2027-01-01');
  fill('Minutes it might take', '15');
  await press('Save responsibility');
  expect(add).toHaveBeenCalledWith({
    title: 'Mop the floor',
    intervalDays: 14,
    estimateMinutes: 15,
    effort: 'unknown',
    lastDoneOn: '2027-01-01',
  });
});

it('marks one as done today', async () => {
  const { actions } = renderList();
  await press('Done: Clean the bathroom');
  expect(actions.complete).toHaveBeenCalledWith(CLEANING, '2027-01-04');
});

const PAUSED = { ...CLEANING, status: 'paused' as const };
const DELETED = { ...CLEANING, status: 'archived' as const };

it.each([
  { responsibility: CLEANING, labels: ['More', 'Pause'], kind: 'pause' },
  { responsibility: CLEANING, labels: ['More', 'Delete'], kind: 'archive' },
  { responsibility: PAUSED, labels: ['Resume'], kind: 'resume' },
  { responsibility: PAUSED, labels: ['Delete'], kind: 'archive' },
  { responsibility: DELETED, labels: ['Bring back'], kind: 'resume' },
])('offers $labels when it is $responsibility.status', async (example) => {
  const { actions } = renderList(example.responsibility);
  for (const label of example.labels) {
    await press(`${label}: Clean the bathroom`);
  }
  expect(actions.update).toHaveBeenCalledWith(example.responsibility, { kind: example.kind });
});

it('puts one off with one more press', async () => {
  const { actions } = renderList();
  await press('Do later: Clean the bathroom');
  await press('Tomorrow');
  expect(actions.update).toHaveBeenCalledWith(CLEANING, { kind: 'defer', until: '2027-01-05' });
});

it('skips one until it would next come round', async () => {
  const { actions } = renderList();
  await press('Skip this time: Clean the bathroom');
  expect(actions.update).toHaveBeenCalledWith(CLEANING, { kind: 'defer', until: '2027-01-11' });
});

it('keeps putting off among the other choices for one that can already wait', async () => {
  const { actions } = renderList(PLANTS);
  expect(screen.queryByRole('button', { name: 'Skip this time: Water the plants' })).toBeNull();
  await press('More: Water the plants');
  await press('Do later: Water the plants');
  await press('In a week');
  expect(actions.update).toHaveBeenCalledWith(PLANTS, { kind: 'defer', until: '2027-01-11' });
});

it('edits one without asking when it was last done', async () => {
  const { actions } = renderList(PAUSED);
  await press('Edit: Clean the bathroom');
  expect(screen.queryByLabelText('When you last did it (optional)')).toBeNull();
  fill('Roughly how many days between times', '10');
  await press('Save');
  expect(actions.save).toHaveBeenCalledWith(PAUSED, expect.objectContaining({ intervalDays: 10 }));
});
