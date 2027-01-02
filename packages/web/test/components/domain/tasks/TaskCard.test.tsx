import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { taskDetails } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { MemoryRouter } from 'react-router';
import { TaskCard } from '#src/components/domain/tasks/TaskCard/TaskCard.tsx';
import { CLOCK, GARDEN, PASSPORT, PLUMBER, TAX } from '#stories/sample-data.ts';
import { chooseFromMenu } from '#test/support/choose-from-menu.ts';

const succeed = () => Promise.resolve('saved' as const);

const renderCard = (task = PASSPORT) => {
  const actions = {
    update: vi.fn(succeed),
    save: vi.fn(succeed),
    split: vi.fn(succeed),
    start: vi.fn(succeed),
  };
  render(<TaskCard task={task} parent={GARDEN} clock={CLOCK} actions={actions} />, {
    wrapper: MemoryRouter,
  });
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
  await chooseFromMenu('Renew passport', 'Do later');
  await press('Cancel');
  expect(screen.queryByRole('button', { name: 'In a week' })).toBeNull();
  await chooseFromMenu('Renew passport', 'Do later');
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
  await chooseFromMenu(task.title, label);
  expect(update).toHaveBeenCalledWith(task, change);
});

it('opens what the priority score is made up of', async () => {
  renderCard();
  await chooseFromMenu('Renew passport', 'Priority score');
  const score = screen.getByRole('region', { name: 'Priority score for Renew passport' });
  expect(score).toBeVisible();
  await press('Close');
  expect(score).not.toBeInTheDocument();
});

it('breaks a task down', async () => {
  const { split } = renderCard();
  await chooseFromMenu('Renew passport', 'Break into steps');
  const steps = screen.getByLabelText('Small steps, one on each line');
  fireEvent.change(steps, { target: { value: 'Find the form\nPrint it' } });
  await press('Save steps');
  expect(split).toHaveBeenCalledWith(PASSPORT, ['Find the form', 'Print it']);
});

it('edits the title, and links to everything else', async () => {
  const { save } = renderCard(TAX);
  await chooseFromMenu(TAX.title, 'Edit');
  expect(screen.queryByLabelText('Deadline date')).toBeNull();
  const advanced = screen.getByRole('link', { name: 'Advanced' });
  expect(advanced).toHaveAttribute('href', `/tasks/${TAX.id}`);
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'File both returns' } });
  await press('Save');
  const details = taskDetails.parse({ ...TAX, title: 'File both returns' });
  expect(save).toHaveBeenCalledWith(TAX, details);
});
