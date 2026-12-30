import { latestPlan, planDetails, planWeek, weeklyPlan, type PlanDetails } from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';

const findLatestWith = (withData: WithAppData) =>
  withData({ read: ['plans'] }, async ({ plans }, context: Context<SessionEnvironment>) => {
    const plan = await plans.findLatest(findOwner(context));
    return context.json(latestPlan.parse({ plan }), HttpStatus.Ok);
  });

const saveWith = (withData: WithAppData) =>
  withData(
    { write: ['plans'] },
    async ({ plans }, context: JsonContext<PlanDetails, SessionEnvironment>) => {
      const week = planWeek.safeParse(context.req.param('week'));
      if (!week.success) {
        return context.json({ error: 'A week starts on a Monday' }, HttpStatus.BadRequest);
      }
      const plan = { ...context.req.valid('json'), week: week.data };
      const saved = await plans.savePlan(findOwner(context), plan);
      return context.json(weeklyPlan.parse(saved), HttpStatus.Ok);
    },
  );

export const createPlanRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/plans/latest', findLatestWith(withData))
    .put('/api/plans/:week', validateJsonBody(planDetails), saveWith(withData));
