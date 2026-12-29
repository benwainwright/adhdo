import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useSignIn } from '#src/components/features/accounts/SignIn/useSignIn.ts';

function setup() {
  const signIn = vi.fn().mockResolvedValue('refused');
  const register = vi.fn().mockResolvedValue('taken');
  const { result } = renderHook(() => useSignIn({ signIn, register }));
  act(() => {
    result.current.setEmail('ada@example.com');
    result.current.setPassword('a long password');
  });
  return { signIn, register, result };
}

const CREDENTIALS = { email: 'ada@example.com', password: 'a long password' };

it('signs in with what was typed and explains a refusal', async () => {
  const { signIn, register, result } = setup();
  let submitting: Promise<void> | undefined;
  act(() => {
    submitting = result.current.submit();
  });
  expect(result.current.isBusy).toBe(true);
  await act(async () => submitting);
  expect(result.current.isBusy).toBe(false);
  expect(signIn).toHaveBeenCalledWith(CREDENTIALS);
  expect(register).not.toHaveBeenCalled();
  expect(result.current.notice).toBe('Wrong email or password.');
  expect(result.current.password).toBe(CREDENTIALS.password);
  signIn.mockResolvedValue('signedIn');
  await act(() => result.current.submit());
  expect(result.current.notice).toBe('');
});

it('returns to signing in once registered, keeping only the email', async () => {
  const { signIn, register, result } = setup();
  act(() => {
    result.current.switchMode();
  });
  expect(result.current.text.title).toBe('Create an account');
  await act(() => result.current.submit());
  expect(result.current.notice).toContain('already registered');
  expect(result.current.text.title).toBe('Create an account');
  register.mockResolvedValue('registered');
  await act(() => result.current.submit());
  expect(register).toHaveBeenLastCalledWith(CREDENTIALS);
  expect(signIn).not.toHaveBeenCalled();
  expect(result.current.text.title).toBe('Sign in');
  expect(result.current.notice).toContain('once an administrator approves');
  expect(result.current.email).toBe(CREDENTIALS.email);
  expect(result.current.password).toBe('');
});
