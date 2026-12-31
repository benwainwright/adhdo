import { session, type Account, type Credentials } from '@starter/core';
import type {
  RegisterOutcome,
  SignInOutcome,
} from '#src/components/features/accounts/SignIn/sign-in-text.ts';
import { client } from '#src/data/client.ts';
import { HttpStatus } from '#src/data/http-status.ts';
import { stopPush } from '#src/lib/push.ts';

export type SessionState =
  | { kind: 'loading' | 'failed' | 'signedOut' }
  | { kind: 'signedIn'; user: Account };

async function readSession(response: { json(): Promise<unknown> }): Promise<SessionState> {
  const { user } = session.parse(await response.json());
  return user ? { kind: 'signedIn', user } : { kind: 'signedOut' };
}

export const loadSession = async () => readSession(await client.api.session.$get());

export async function endSession() {
  const state = await readSession(await client.api.session.$delete());
  await stopPush();
  return state;
}

export async function register(json: Credentials): Promise<RegisterOutcome> {
  try {
    const response = await client.api.registrations.$post({ json });
    if (response.status === HttpStatus.Conflict) {
      return 'taken';
    }
    return response.ok ? 'registered' : 'failed';
  } catch {
    return 'failed';
  }
}

export async function startSession(
  json: Credentials,
): Promise<{ outcome: SignInOutcome; state?: SessionState }> {
  try {
    const response = await client.api.session.$post({ json });
    if (response.status === HttpStatus.Unauthorised) {
      return { outcome: 'refused' };
    }
    if (response.status === HttpStatus.Forbidden) {
      return { outcome: 'pending' };
    }
    return { outcome: 'signedIn', state: await readSession(response) };
  } catch {
    return { outcome: 'failed' };
  }
}
