import { latestCheckIn, newCheckIn, recentCheckIns, type NewCheckIn } from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';

const findLatestWith = (withData: WithAppData) =>
  withData({ read: ['checkIns'] }, async ({ checkIns }, context: Context<SessionEnvironment>) => {
    const checkIn = await checkIns.findLatest(findOwner(context));
    return context.json(latestCheckIn.parse({ checkIn }), HttpStatus.Ok);
  });

const listRecentWith = (withData: WithAppData) =>
  withData({ read: ['checkIns'] }, async ({ checkIns }, context: Context<SessionEnvironment>) => {
    const recent = await checkIns.listRecent(findOwner(context));
    return context.json(recentCheckIns.parse({ checkIns: recent }), HttpStatus.Ok);
  });

const createWith = (withData: WithAppData) =>
  withData(
    { write: ['checkIns'] },
    async ({ checkIns }, context: JsonContext<NewCheckIn, SessionEnvironment>) => {
      const saved = await checkIns.saveCheckInOnce(findOwner(context), context.req.valid('json'));
      return saved
        ? context.json(newCheckIn.parse(saved), HttpStatus.Created)
        : context.json({ error: 'That ID is taken' }, HttpStatus.Conflict);
    },
  );

export const createCheckInRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/check-ins/latest', findLatestWith(withData))
    .get('/api/check-ins/recent', listRecentWith(withData))
    .post('/api/check-ins', validateJsonBody(newCheckIn), createWith(withData));
