import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { TaskCard } from '#src/components/domain/tasks/TaskCard/TaskCard.tsx';
import { CLOCK, GARDEN, PASSPORT, PLUMBER } from '#stories/sample-data.ts';

const succeed = () => Promise.resolve('saved' as const);

const renderCard = (task = PASSPORT) => {
  const actions = {
    update: vi.fn(succeed),
    save: vi.fn(succeed),
    split: vi.fn(succeed),
    start: vi.fn(succeed),
  };
  render(<TaskCard task={task} parent={GARDEN} clock={CLOCK} actions={actions} />);
  return actions;
};

it('says what a step leads to', () => {
  renderCard();
  expect(screen.getByText('A step towards “Plan the garden”')).toBeVisible();
});

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

it('puts a task off until a day that suits', async () => {
  const { update } = renderCard();
  await press('More: Renew passport');
  await press('Do later: Renew passport');
  await press('In a week');
  expect(update).toHaveBeenCalledWith(PASSPORT, { kind: 'defer', until: '2027-01-11' });
});

it.each([
  { task: PASSPORT, label: 'Waiting on someone', change: { kind: 'wait' } },
  { task: PASSPORT, label: 'Delete', change: { kind: 'archive' } },
  { task: PLUMBER, label: 'Bring back now', change: { kind: 'reopen' } },
  { task: GARDEN, label: 'Bring back now', change: { kind: 'reopen' } },
])('offers "$label" for $task.title', async ({ task, label, change }) => {
  const { update } = renderCard(task);
  await press(`More: ${task.title}`);
  await press(`${label}: ${task.title}`);
  expect(update).toHaveBeenCalledWith(task, change);
});

it('opens what the priority score is made up of', async () => {
  renderCard();
  await press('More: Renew passport');
  await press('Priority score: Renew passport');
  expect(screen.getByRole('region', { name: 'Priority score for Renew passport' })).toBeVisible();
});

it('breaks a task down', async () => {
  const { split } = renderCard();
  await press('More: Renew passport');
  await press('Break into steps: Renew passport');
  const steps = screen.getByLabelText('Small steps, one on each line');
  fireEvent.change(steps, { target: { value: 'Find the form\nPrint it' } });
  await press('Save steps');
  expect(split).toHaveBeenCalledWith(PASSPORT, ['Find the form', 'Print it']);
});

it('edits every detail', async () => {
  const { save } = renderCard();
  await press('More: Renew passport');
  await press('Edit: Renew passport');
  const values = {
    Title: 'Renew both passports',
    Notes: 'Photos are in the drawer',
    'Minutes it might take': '45',
    'Energy it needs': 'medium',
    'How much it matters': 'high',
    'Deadline date': '2027-02-01',
    'Deadline time': '17:00',
    'Not before': '2027-01-05',
    Until: '2027-01-09',
    'Suggest it on': 'chosen',
  };
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  for (const name of ['Thursday', 'Monday', 'Friday', 'Friday']) {
    await userEvent.click(screen.getByRole('checkbox', { name }));
  }
  await press('Save');
  expect(save).toHaveBeenCalledWith(PASSPORT, {
    title: 'Renew both passports',
    notes: 'Photos are in the drawer',
    projectId: null,
    estimateMinutes: 45,
    effort: 'medium',
    importance: 'high',
    dueDate: '2027-02-01',
    dueTime: '17:00',
    hopedFrom: '2027-01-05',
    hopedUntil: '2027-01-09',
    allowedDays: ['monday', 'thursday'],
  });
});
