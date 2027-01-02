import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Workload } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { MemoryRouter } from 'react-router';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import { CLOCK, LOFT, NOVEL, PLUMBER, SPANISH } from '#stories/sample-data.ts';
import { TODAY } from '#stories/sample-today.ts';
import { chooseFromMenu, openMenu } from '#test/support/choose-from-menu.ts';

const succeed = () => Promise.resolve('saved' as const);
const NOTHING = { tasks: [], projects: [], responsibilities: [] };

const renderLook = (data: Partial<Workload>) => {
  const tasks = {
    update: vi.fn(succeed),
    save: vi.fn(succeed),
    split: vi.fn(succeed),
    start: vi.fn(succeed),
    add: vi.fn(succeed),
  };
  const projects = { update: vi.fn(succeed) };
  const options = { clock: CLOCK, most: 1, actions: { tasks, projects } };
  const view = render(<SecondLook {...options} data={{ ...NOTHING, ...data }} />, {
    wrapper: MemoryRouter,
  });
  const showNext = (next: Partial<Workload>) => {
    view.rerender(<SecondLook {...options} data={{ ...NOTHING, ...next }} />);
  };
  return { tasks, projects, showNext };
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

const OLD = { ...LOFT, timesDeferred: 0, consideredAt: '2026-10-01T12:00:00.000Z' };
const WAITING = { ...PLUMBER, consideredAt: '2026-12-01T12:00:00.000Z' };

it.each([
  { what: 'an old task', task: OLD },
  { what: 'something put off', task: LOFT },
  { what: 'something waited on', task: WAITING },
])(
  'offers everything else that can be done with $what, without repeating any',
  async ({ task }) => {
    const actions = { ...TODAY.actions, tasks: { ...TODAY.actions.tasks, save: vi.fn(succeed) } };
    const data = { ...NOTHING, tasks: [task] };
    render(<SecondLook {...{ data, actions }} clock={CLOCK} most={1} includesAside />, {
      wrapper: MemoryRouter,
    });
    await openMenu(task.title);
    for (const label of [
      'Done',
      'Edit',
      'Do later',
      'Break into steps',
      'Priority score',
      'Delete',
    ]) {
      const ways = [
        ...screen.queryAllByRole('button', { name: `${label}: ${task.title}` }),
        ...screen.queryAllByRole('menuitem', { name: label }),
      ];
      expect(ways).toHaveLength(1);
    }
    await userEvent.keyboard('{Escape}');
    await chooseFromMenu(task.title, 'Edit');
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Something else' } });
    await press('Save');
    const changed = expect.objectContaining({ title: 'Something else' }) as unknown;
    expect(actions.tasks.save).toHaveBeenCalledWith(task, changed);
  },
);

it('lets an old task be kept, made smaller, put off or deleted', async () => {
  const old = { ...LOFT, timesDeferred: 0, consideredAt: '2026-10-01T12:00:00.000Z' };
  const { tasks } = renderLook({ tasks: [old] });
  expect(screen.getByText(/Does it still matter\?/)).toBeVisible();
  await press('Keep it: Clear the loft');
  expect(tasks.update).toHaveBeenLastCalledWith(old, { kind: 'keep' });
  await press('Break into steps: Clear the loft');
  const steps = screen.getByLabelText('Small steps, one on each line');
  fireEvent.change(steps, { target: { value: 'Fill one bag' } });
  await press('Save steps');
  expect(tasks.split).toHaveBeenCalledWith(old, ['Fill one bag']);
  await press('Do later: Clear the loft');
  await press('Tomorrow');
  expect(tasks.update).toHaveBeenLastCalledWith(old, { kind: 'defer', until: '2027-01-05' });
  await press('Delete: Clear the loft');
  expect(tasks.update).toHaveBeenLastCalledWith(old, { kind: 'archive' });
});

it('asks what is in the way of something put off, and helps with each answer', async () => {
  const { tasks } = renderLook({ tasks: [LOFT] });
  expect(screen.getByText(/What’s getting in the way\?/)).toBeVisible();
  await press('Too big: Clear the loft');
  const steps = screen.getByLabelText('Small steps, one on each line');
  fireEvent.change(steps, { target: { value: 'Fill one bag' } });
  await press('Save steps');
  expect(tasks.split).toHaveBeenLastCalledWith(LOFT, ['Fill one bag']);
  await press('Not sure how to start: Clear the loft');
  const first = screen.getByLabelText('What’s a 10-minute first step?');
  fireEvent.change(first, { target: { value: 'Find the ladder' } });
  await press('Save step');
  expect(tasks.start).toHaveBeenLastCalledWith(LOFT, 'Find the ladder');
  await press('Do later: Clear the loft');
  const reason = screen.getByLabelText('What’s getting in the way? (optional)');
  fireEvent.change(reason, { target: { value: 'unclear' } });
  await press('Tomorrow');
  const delay = { kind: 'defer', until: '2027-01-05', obstacle: 'unclear' };
  expect(tasks.update).toHaveBeenLastCalledWith(LOFT, delay);
  for (const [label, obstacle] of [
    ['Takes too much energy', 'tiring'],
    ['Needs more time', 'no-time'],
    ['Dreading it', 'dreaded'],
  ]) {
    await press(`${String(label)}: Clear the loft`);
    expect(tasks.update).toHaveBeenLastCalledWith(LOFT, { kind: 'keep', obstacle });
  }
  for (const [label, kind] of [
    ['Waiting on someone', 'wait'],
    ['Keep it', 'keep'],
    ['Delete', 'archive'],
  ]) {
    await press(`${String(label)}: Clear the loft`);
    expect(tasks.update).toHaveBeenLastCalledWith(LOFT, { kind });
  }
});

it('lets a project be kept, moved on, paused or deleted', async () => {
  const { projects, tasks } = renderLook({ projects: [NOVEL] });
  for (const [label, kind] of [
    ['Keep it', 'keep'],
    ['Pause', 'pause'],
    ['Delete', 'archive'],
  ]) {
    await press(`${String(label)}: Write a novel`);
    expect(projects.update).toHaveBeenLastCalledWith(NOVEL, { kind });
  }
  await press('Add a step: Write a novel');
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Name the hero' } });
  await press('Save step');
  const step = { title: 'Name the hero', projectId: NOVEL.id };
  expect(tasks.add).toHaveBeenCalledWith(expect.objectContaining(step));
});

it('asks for news of what was set aside, only where it’s wanted', async () => {
  const waiting = { ...PLUMBER, consideredAt: '2026-12-01T12:00:00.000Z' };
  const paused = { ...SPANISH, movedAt: '2026-11-01T12:00:00.000Z' };
  const data = { ...NOTHING, tasks: [waiting], projects: [paused] };
  const updateTask = vi.fn(succeed);
  const updateProject = vi.fn(succeed);
  const actions = {
    tasks: { ...TODAY.actions.tasks, update: updateTask },
    projects: { update: updateProject },
  };
  const options = { data, actions, clock: CLOCK, most: 2 };
  const { unmount } = render(<SecondLook {...options} />);
  expect(screen.queryByRole('region', { name: 'Worth a second look' })).toBeNull();
  unmount();
  render(<SecondLook {...options} includesAside />);
  expect(screen.getByText(/Is there any news\?/)).toBeVisible();
  expect(screen.getByText(/Is it time to pick it up again\?/)).toBeVisible();
  for (const [label, kind] of [
    ['Bring back now', 'reopen'],
    ['Still waiting', 'keep'],
    ['Delete', 'archive'],
  ]) {
    await press(`${String(label)}: ${waiting.title}`);
    expect(updateTask).toHaveBeenLastCalledWith(waiting, { kind });
  }
  for (const [label, kind] of [
    ['Resume', 'resume'],
    ['Keep it paused', 'pause'],
    ['Delete', 'archive'],
  ]) {
    await press(`${String(label)}: ${paused.title}`);
    expect(updateProject).toHaveBeenLastCalledWith(paused, { kind });
  }
});

it('only asks about another when invited', async () => {
  const { showNext } = renderLook({ tasks: [LOFT], projects: [] });
  showNext({ projects: [NOVEL] });
  expect(screen.queryByRole('heading', { name: 'Write a novel' })).toBeNull();
  await press('Look at another');
  expect(screen.getByRole('heading', { name: 'Write a novel' })).toBeVisible();
});
