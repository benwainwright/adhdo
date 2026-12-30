import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { PrivateCache } from '#src/PrivateCache.tsx';
import { useCommands } from '#src/useCommands.ts';

const renderCommands = () => renderHook(useCommands, { wrapper: PrivateCache });

it('says what was done and offers to undo it', async () => {
  const { result } = renderCommands();
  const undo = vi.fn();
  await act(() =>
    result.current.run({ send: () => Promise.resolve({ ok: true }), done: 'Saved.', undo }),
  );
  expect(result.current.notice).toEqual({ text: 'Saved.', undo });
});

const delayAnswer = () => {
  const { promise, resolve } = Promise.withResolvers<{ ok: boolean }>();
  return { send: () => promise, answer: resolve };
};

it.each([
  { ok: true, text: 'Second.' },
  { ok: false, text: 'Couldn’t save the first.' },
])('offers to undo the latest thing, unless an earlier one failed: $ok', async ({ ok, text }) => {
  const { result } = renderCommands();
  const slow = delayAnswer();
  await act(async () => {
    const first = result.current.run({
      send: slow.send,
      done: 'First.',
      failed: 'Couldn’t save the first.',
    });
    await result.current.run({ send: () => Promise.resolve({ ok: true }), done: 'Second.' });
    slow.answer({ ok });
    await first;
  });
  expect(result.current.notice.text).toBe(text);
});

it.each([
  { how: 'is refused', send: () => Promise.resolve({ ok: false }) },
  { how: 'never arrives', send: () => Promise.reject(new Error('offline')) },
])('says that nothing changed when the request $how', async ({ send }) => {
  const { result } = renderCommands();
  await act(async () => {
    expect(await result.current.run({ send, done: 'Saved.' })).toBe('failed');
  });
  expect(result.current.notice.text).toMatch(/^Couldn’t save that/);
});
