import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { MemoryRouter } from 'react-router';
import { ProjectList } from '#src/components/features/projects/ProjectList/ProjectList.tsx';
import { CLOCK, MEASURE, SHELVES, SPANISH } from '#stories/sample-data.ts';
import { chooseFromMenu } from '#test/support/choose-from-menu.ts';

const succeed = () => Promise.resolve('saved' as const);

const renderList = (project = SHELVES) => {
  const steps = {
    add: vi.fn(succeed),
    update: vi.fn(succeed),
    save: vi.fn(succeed),
    split: vi.fn(succeed),
    start: vi.fn(succeed),
  };
  const actions = { update: vi.fn(succeed), save: vi.fn(succeed), steps };
  const add = vi.fn(succeed);
  const state = { kind: 'ready', data: { projects: [project], tasks: [MEASURE] } } as const;
  const shared = { clock: CLOCK, notice: { text: '' }, mostActive: 3, retry: vi.fn() };
  render(<ProjectList {...shared} {...{ state, actions, add }} />, { wrapper: MemoryRouter });
  return { actions, add };
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

const fillTitle = (value: string) => {
  fireEvent.change(screen.getByLabelText('Title'), { target: { value } });
};

it('adds a project', async () => {
  const { add } = renderList();
  await press('New project');
  fillTitle('Plan a trip');
  expect(screen.getByRole('link', { name: 'Advanced' })).toHaveAttribute('href', '/projects/new');
  await press('Save project');
  const details = { title: 'Plan a trip', outcome: '', importance: 'normal' };
  expect(add).toHaveBeenCalledWith(details);
});

it('adds a step to the project it is under, and finishes one', async () => {
  const { actions } = renderList();
  await press('Done: Measure the alcove');
  expect(actions.steps.update).toHaveBeenCalledWith(MEASURE, { kind: 'complete' });
  await press('Add a step: Build shelves');
  fillTitle('Buy brackets');
  await press('Save step');
  expect(actions.steps.add).toHaveBeenCalledWith(
    expect.objectContaining({ title: 'Buy brackets', projectId: SHELVES.id }),
  );
});

it('deletes a step', async () => {
  const { actions } = renderList();
  await chooseFromMenu('Measure the alcove', 'Delete');
  expect(actions.steps.update).toHaveBeenCalledWith(MEASURE, { kind: 'archive' });
  expect(actions.update).not.toHaveBeenCalled();
});

it('puts off a step', async () => {
  const { actions } = renderList();
  await chooseFromMenu('Measure the alcove', 'Do later');
  await press('Tomorrow');
  const change = { kind: 'defer', until: '2027-01-05' };
  expect(actions.steps.update).toHaveBeenCalledWith(MEASURE, change);
});

it('edits a step', async () => {
  const { actions } = renderList();
  await chooseFromMenu('Measure the alcove', 'Edit');
  fillTitle('Measure both alcoves');
  await press('Save step');
  expect(actions.steps.save).toHaveBeenCalledWith(
    MEASURE,
    expect.objectContaining({ title: 'Measure both alcoves', projectId: SHELVES.id }),
  );
});

it.each([
  { project: SHELVES, label: 'Pause', kind: 'pause' },
  { project: SHELVES, label: 'Mark as finished', kind: 'complete' },
  { project: SHELVES, label: 'Delete', kind: 'archive' },
  { project: SPANISH, label: 'Delete', kind: 'archive' },
])('has $label in the menu of an $project.status project', async ({ project, label, kind }) => {
  const { actions } = renderList(project);
  await chooseFromMenu(project.title, label);
  expect(actions.update).toHaveBeenCalledWith(project, { kind });
});

it.each([
  { project: SPANISH, label: 'Resume' },
  { project: { ...SHELVES, status: 'completed' as const }, label: 'Bring back' },
  { project: { ...SHELVES, status: 'archived' as const }, label: 'Bring back' },
])('offers $label for a project that is $project.status', async ({ project, label }) => {
  const { actions } = renderList(project);
  await press(`${label}: ${project.title}`);
  expect(actions.update).toHaveBeenCalledWith(project, { kind: 'resume' });
});

it('edits a project', async () => {
  const { actions } = renderList();
  await chooseFromMenu('Build shelves', 'Edit');
  const advanced = screen.getByRole('link', { name: 'Advanced' });
  expect(advanced).toHaveAttribute('href', `/projects/${SHELVES.id}`);
  fillTitle('Build more shelves');
  await press('Save');
  expect(actions.save).toHaveBeenCalledWith(
    SHELVES,
    expect.objectContaining({ title: 'Build more shelves' }),
  );
});
