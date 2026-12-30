import { capture, inboxItem, inboxList, type Capture } from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';

const listWith = (withData: WithAppData) =>
  withData({ read: ['inbox'] }, async ({ inbox }, context: Context<SessionEnvironment>) => {
    const items = await inbox.listItems(findOwner(context));
    return context.json(inboxList.parse({ items }), HttpStatus.Ok);
  });

const saveWith = (withData: WithAppData) =>
  withData(
    { write: ['inbox'] },
    async ({ inbox }, context: JsonContext<Capture, SessionEnvironment>) => {
      const saved = await inbox.saveItemOnce(findOwner(context), context.req.valid('json'));
      return saved
        ? context.json(inboxItem.parse(saved), HttpStatus.Created)
        : context.json({ error: 'That ID is taken' }, HttpStatus.Conflict);
    },
  );

export const createInboxRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/inbox', listWith(withData))
    .post('/api/inbox', validateJsonBody(capture), saveWith(withData));
