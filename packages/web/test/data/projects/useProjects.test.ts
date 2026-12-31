import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useProjects } from '#src/data/projects/useProjects.ts';
import { SHELVES } from '#stories/sample-data.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('shows projects after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(useProjects, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/projects', [{ projects: [SHELVES] }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: [SHELVES] });
  });
});
