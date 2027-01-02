import {
  capture,
  inboxItem,
  inboxList,
  inboxOutcome,
  type Capture,
  type InboxOutcome,
} from '@starter/core';
import { Hono, type Context } from 'hono';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import { readPathId } from '#src/app/path-id.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';
import { findTaskProblem } from '#src/tasks/find-task-problem.ts';

const captureOnce = capture.extend({ id: z.uuid().default(() => randomUUID()) });

const listWith = (withData: WithAppData, state: 'unprocessed' | 'note') =>
  withData({ read: ['inbox'] }, async ({ inbox }, context: Context<SessionEnvironment>) => {
    const items = await inbox.listItems(findOwner(context), state);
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

const updateOutcomeWith = (withData: WithAppData) =>
  withData(
    { write: ['inbox', 'responsibilities'], readWrite: ['projects', 'tasks'] },
    async ({ inbox, ...sources }, context: JsonContext<InboxOutcome, SessionEnvironment>) => {
      const outcome = context.req.valid('json');
      const owner = findOwner(context);
      const problem =
        outcome.kind === 'task'
          ? await findTaskProblem({ owner, ...sources }, outcome.task)
          : undefined;
      if (problem !== undefined) {
        return context.json({ error: problem }, HttpStatus.BadRequest);
      }
      const result = await inbox.updateOutcome(owner, { id: readPathId(context), outcome });
      if (result === 'missing') {
        return context.json({ error: 'No such item' }, HttpStatus.NotFound);
      }
      return result === 'saved'
        ? context.json({ kind: outcome.kind }, HttpStatus.Ok)
        : context.json({ error: 'Already turned into something else' }, HttpStatus.Conflict);
    },
  );

export const createInboxRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/inbox', listWith(withData, 'unprocessed'))
    .get('/api/notes', listWith(withData, 'note'))
    .post('/api/inbox', validateJsonBody(captureOnce), saveWith(withData))
    .put('/api/inbox/:id/outcome', validateJsonBody(inboxOutcome), updateOutcomeWith(withData));
