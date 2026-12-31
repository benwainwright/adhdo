import { accessKeyList, createdAccessKey, newAccessKey, type NewAccessKey } from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { createToken, hashToken } from '#src/accounts/session-tokens.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import { readPathId } from '#src/app/path-id.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';

const listWith = (withData: WithAppData) =>
  withData(
    { read: ['accessKeys'] },
    async ({ accessKeys }, context: Context<SessionEnvironment>) => {
      const keys = await accessKeys.listKeys(findOwner(context));
      return context.json(accessKeyList.parse({ keys }), HttpStatus.Ok);
    },
  );

const createWith = (withData: WithAppData) =>
  withData(
    { write: ['accessKeys'] },
    async ({ accessKeys }, context: JsonContext<NewAccessKey, SessionEnvironment>) => {
      const secret = `adhdo_${createToken()}`;
      const key = { ...context.req.valid('json'), secretHash: hashToken(secret) };
      return (await accessKeys.saveUnusedKey(findOwner(context), key))
        ? context.json(createdAccessKey.parse({ secret }), HttpStatus.Created)
        : context.json({ error: 'That ID is taken' }, HttpStatus.Conflict);
    },
  );

const deleteWith = (withData: WithAppData) =>
  withData(
    { write: ['accessKeys'] },
    async ({ accessKeys }, context: Context<SessionEnvironment>) => {
      await accessKeys.deleteKey(findOwner(context), readPathId(context));
      return context.json({ saved: true }, HttpStatus.Ok);
    },
  );

export const createAccessKeyRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/access-keys', listWith(withData))
    .post('/api/access-keys', validateJsonBody(newAccessKey), createWith(withData))
    .delete('/api/access-keys/:id', deleteWith(withData));
