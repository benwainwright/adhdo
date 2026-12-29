import type { Credentials } from '@starter/core';
import { useState } from 'react';
import {
  getNotice,
  REGISTERING,
  SIGNING_IN,
  type RegisterOutcome,
  type SignInOutcome,
} from './sign-in-text.ts';

export interface SignInActions {
  readonly signIn: (credentials: Credentials) => Promise<SignInOutcome>;
  readonly register: (credentials: Credentials) => Promise<RegisterOutcome>;
}

export function useSignIn({ signIn, register }: SignInActions) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const submit = async () => {
    setIsBusy(true);
    setNotice('');
    const outcome = await (isRegistering ? register : signIn)({ email, password });
    setNotice(getNotice(outcome));
    setIsBusy(false);
    if (outcome !== 'registered') {
      return;
    }
    setIsRegistering(false);
    setPassword('');
  };

  const switchMode = () => {
    setIsRegistering(!isRegistering);
    setNotice('');
  };

  const text = isRegistering ? REGISTERING : SIGNING_IN;
  return { text, email, setEmail, password, setPassword, notice, isBusy, submit, switchMode };
}
