import { createdAccessKey, type KeyAccess } from '@starter/core';
import { randomUUID } from 'node:crypto';
import type { accountsApp } from './accounts-app.ts';

type Send = Awaited<ReturnType<typeof accountsApp>>['send'];

export const createKeyWith = (send: Send, cookie: string) => async (access: KeyAccess) => {
  const id = randomUUID();
  const body = { id, name: 'My phone', access };
  const response = await send('/api/access-keys', { method: 'POST', cookie, body });
  const { secret } = createdAccessKey.parse(await response.json());
  return { id, secret, body };
};
