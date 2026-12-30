import { preferences as preferencesSchema, type Preferences } from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';

const findWith = (withData: WithAppData) =>
  withData(
    { read: ['preferences'] },
    async ({ preferences }, context: Context<SessionEnvironment>) =>
      context.json(await preferences.findPreferences(findOwner(context)), HttpStatus.Ok),
  );

const saveWith = (withData: WithAppData) =>
  withData(
    { write: ['preferences'] },
    async ({ preferences }, context: JsonContext<Preferences, SessionEnvironment>) => {
      const choices = context.req.valid('json');
      await preferences.savePreferences(findOwner(context), choices);
      return context.json(choices, HttpStatus.Ok);
    },
  );

export const createPreferenceRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/preferences', findWith(withData))
    .put('/api/preferences', validateJsonBody(preferencesSchema), saveWith(withData));
