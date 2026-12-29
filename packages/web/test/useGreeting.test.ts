import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useGreeting } from '#src/useGreeting.ts';

it('shows loading first and rejects invalid responses', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ message: '' })));
  const { result } = renderHook(useGreeting);
  expect(result.current.state.kind).toBe('loading');
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
});
