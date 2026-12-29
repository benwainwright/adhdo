import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useSettings } from '#src/useSettings.ts';

it.each([
  [Response.json({ heading: 'Dashboard' }), 'Dashboard'],
  [Response.json({ heading: '' }), 'Home'],
  [new Response(null, { status: 503 }), 'Home'],
] as const)('loads the heading or falls back to Home for %o', async (response, heading) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response));
  const { result } = renderHook(useSettings);
  expect(result.current).toBeUndefined();
  await waitFor(() => {
    expect(result.current).toEqual({ heading });
  });
});
