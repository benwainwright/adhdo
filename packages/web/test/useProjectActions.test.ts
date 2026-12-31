import { act, renderHook, waitFor } from '@testing-library/react';
import { projectDetails, type Project, type ProjectChange } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/PrivateCache.tsx';
import { useProjectActions } from '#src/useProjectActions.ts';
import { useProjects } from '#src/useProjects.ts';
import { SHELVES, SPANISH } from '#stories/sample-data.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

const useBoth = () => ({ projects: useProjects(), ...useProjectActions() });

const renderProjects = async (answers: Parameters<typeof stubApi>[0] = {}) => {
  const api = stubApi({ 'GET /api/projects': [{ projects: [SHELVES, SPANISH] }], ...answers });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.projects.state.kind).toBe('ready');
  });
  return { api, result };
};

it('shows projects after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.projects.state.kind).toBe('failed');
  });
  api.answer('GET /api/projects', [{ projects: [SHELVES] }]);
  act(() => {
    result.current.projects.retry();
  });
  await waitFor(() => {
    expect(result.current.projects.state).toEqual({ kind: 'ready', data: [SHELVES] });
  });
});

const CASES: {
  project: Project;
  kind: ProjectChange['kind'];
  notice: RegExp;
  reverse: ProjectChange['kind'];
}[] = [
  { project: SHELVES, kind: 'pause', notice: /^Paused/, reverse: 'resume' },
  { project: SPANISH, kind: 'resume', notice: /^Back/, reverse: 'pause' },
  { project: SHELVES, kind: 'complete', notice: /^Finished/, reverse: 'resume' },
  { project: SHELVES, kind: 'archive', notice: /^Deleted/, reverse: 'resume' },
  {
    project: { ...SHELVES, status: 'completed' },
    kind: 'resume',
    notice: /^Back/,
    reverse: 'complete',
  },
  {
    project: { ...SHELVES, status: 'archived' },
    kind: 'resume',
    notice: /^Back/,
    reverse: 'archive',
  },
];

it.each(CASES)('can undo $kind on a project that is $project.status', async (example) => {
  const { project, kind, notice, reverse } = example;
  const { api, result } = await renderProjects({
    [`POST /api/projects/${project.id}/changes`]: [project],
  });
  await act(() => result.current.actions.update(project, { kind }));
  expect(result.current.notice.text).toMatch(notice);
  act(() => {
    result.current.notice.undo?.();
  });
  await waitFor(() => {
    expect(readSent(api, 'POST')).toEqual([{ kind }, { kind: reverse }]);
  });
});

it('keeps a project that still matters, with nothing to undo', async () => {
  const { api, result } = await renderProjects({
    [`POST /api/projects/${SHELVES.id}/changes`]: [SHELVES],
  });
  await act(() => result.current.actions.update(SHELVES, { kind: 'keep' }));
  expect(readSent(api, 'POST')).toEqual([{ kind: 'keep' }]);
  expect(result.current.notice.text).toMatch(/\S/);
  expect(result.current.notice.undo).toBeUndefined();
});

it('shows a change at once, and puts it back if it couldn’t be saved', async () => {
  const { api, result } = await renderProjects();
  const request = Promise.withResolvers<Response>();
  api.fetch.mockImplementationOnce(() => request.promise);
  let saving: Promise<string> | undefined;
  act(() => {
    saving = result.current.actions.update(SHELVES, { kind: 'pause' });
  });
  await waitFor(() => {
    expect(result.current.projects.state).toMatchObject({ data: [{ status: 'paused' }, SPANISH] });
  });
  await act(async () => {
    request.resolve(Response.json({}, { status: 500 }));
    expect(await saving).toBe('failed');
  });
  expect(result.current.projects.state).toMatchObject({ data: [SHELVES, SPANISH] });
});

it('adds the same project again when an answer was lost', async () => {
  const { api, result } = await renderProjects();
  const details = projectDetails.parse({ title: 'Build more shelves' });
  await act(() => result.current.add(details));
  api.answer('POST /api/projects', [SHELVES, 201]);
  await act(() => result.current.add(details));
  const [first, again] = readSent(api, 'POST');
  expect(again).toEqual(first);
});

it('edits and adds projects', async () => {
  const { api, result } = await renderProjects({
    [`PUT /api/projects/${SHELVES.id}`]: [SHELVES],
    'POST /api/projects': [SHELVES, 201],
  });
  const details = projectDetails.parse({ title: 'Build more shelves' });
  await act(() => result.current.actions.save(SHELVES, details));
  expect(result.current.notice.text).toBe('Saved.');
  expect(readSent(api, 'PUT')).toEqual([details]);
  await act(() => result.current.add(details));
  expect(result.current.notice.text).toMatch(/first small step/);
  expect(readSent(api, 'POST')).toEqual([{ ...details, id: expect.any(String) as unknown }]);
});
