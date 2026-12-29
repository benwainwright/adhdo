import { SHORTEST_PASSWORD } from '@starter/core';

export type SignInOutcome = 'signedIn' | 'refused' | 'pending' | 'failed';
export type RegisterOutcome = 'registered' | 'taken' | 'failed';

const NOTICES = new Map<SignInOutcome | RegisterOutcome, string>([
  ['refused', 'Wrong email or password.'],
  ['pending', 'Your account is waiting for an administrator to approve it.'],
  ['failed', 'Something went wrong. Try again.'],
  [
    'registered',
    'Thanks for registering. You can sign in once an administrator approves your account.',
  ],
  ['taken', 'That email is already registered. Sign in instead.'],
]);

export const getNotice = (outcome: SignInOutcome | RegisterOutcome) => NOTICES.get(outcome) ?? '';

export const SIGNING_IN = {
  title: 'Sign in',
  switchLabel: 'Create an account',
  passwordLabel: 'Password',
  passwordField: { autoComplete: 'current-password' },
} as const;

export const REGISTERING = {
  title: 'Create an account',
  switchLabel: 'Sign in instead',
  passwordLabel: `Password (at least ${String(SHORTEST_PASSWORD)} characters)`,
  passwordField: { autoComplete: 'new-password', minLength: SHORTEST_PASSWORD },
} as const;
