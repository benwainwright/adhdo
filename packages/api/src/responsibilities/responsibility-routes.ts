import {
  completion,
  newResponsibility,
  responsibility,
  responsibilityChange,
  responsibilityDetails,
  responsibilityList,
  type Completion,
  type NewResponsibility,
  type ResponsibilityChange,
  type ResponsibilityDetails,
} from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import { readPathId } from '#src/app/path-id.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';

const COMPLETION_PATH = '/api/responsibilities/:id/completions/:completionId';

const listWith = (withData: WithAppData) =>
  withData(
    { read: ['responsibilities', 'completions'] },
    async ({ responsibilities }, context: Context<SessionEnvironment>) => {
      const listed = await responsibilities.listResponsibilities(findOwner(context));
      return context.json(responsibilityList.parse({ responsibilities: listed }), HttpStatus.Ok);
    },
  );

const createWith = (withData: WithAppData) =>
  withData(
    { write: ['responsibilities'] },
    async ({ responsibilities }, context: JsonContext<NewResponsibility, SessionEnvironment>) => {
      const saved = await responsibilities.saveOnce(findOwner(context), context.req.valid('json'));
      return saved
        ? context.json(responsibility.parse(saved), HttpStatus.Created)
        : context.json({ error: 'That ID is taken' }, HttpStatus.Conflict);
    },
  );

const answerWith = (context: Context, saved: unknown) =>
  saved === undefined
    ? context.json({ error: 'No such responsibility' }, HttpStatus.NotFound)
    : context.json(responsibility.parse(saved), HttpStatus.Ok);

const updateDetailsWith = (withData: WithAppData) =>
  withData(
    { write: ['responsibilities'] },
    async (
      { responsibilities },
      context: JsonContext<ResponsibilityDetails, SessionEnvironment>,
    ) => {
      const details = { ...context.req.valid('json'), id: readPathId(context) };
      return answerWith(context, await responsibilities.updateDetails(findOwner(context), details));
    },
  );

const updateStatusWith = (withData: WithAppData) =>
  withData(
    { write: ['responsibilities'] },
    async (
      { responsibilities },
      context: JsonContext<ResponsibilityChange, SessionEnvironment>,
    ) => {
      const update = { id: readPathId(context), change: context.req.valid('json') };
      return answerWith(context, await responsibilities.updateStatus(findOwner(context), update));
    },
  );

const saveCompletionWith = (withData: WithAppData) =>
  withData(
    { write: ['completions', 'responsibilities'] },
    async ({ completions }, context: JsonContext<Completion, SessionEnvironment>) => {
      const result = await completions.saveCompletionOnce(findOwner(context), {
        id: readPathId(context, 'completionId'),
        responsibilityId: readPathId(context),
        doneOn: context.req.valid('json').on,
      });
      return result === 'saved'
        ? context.json({ saved: true }, HttpStatus.Ok)
        : context.json({ error: 'No such responsibility' }, HttpStatus.NotFound);
    },
  );

const deleteCompletionWith = (withData: WithAppData) =>
  withData(
    { write: ['completions'] },
    async ({ completions }, context: Context<SessionEnvironment>) => {
      await completions.deleteCompletion(findOwner(context), readPathId(context, 'completionId'));
      return context.json({ saved: true }, HttpStatus.Ok);
    },
  );

export const createResponsibilityRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/responsibilities', listWith(withData))
    .post('/api/responsibilities', validateJsonBody(newResponsibility), createWith(withData))
    .put(
      '/api/responsibilities/:id',
      validateJsonBody(responsibilityDetails),
      updateDetailsWith(withData),
    )
    .post(
      '/api/responsibilities/:id/changes',
      validateJsonBody(responsibilityChange),
      updateStatusWith(withData),
    )
    .put(COMPLETION_PATH, validateJsonBody(completion), saveCompletionWith(withData))
    .delete(COMPLETION_PATH, deleteCompletionWith(withData));
