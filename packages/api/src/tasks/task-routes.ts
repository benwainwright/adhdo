import {
  newTask,
  task,
  taskChange,
  taskDetails,
  taskList,
  taskSteps,
  type NewTask,
  type TaskChange,
  type TaskDetails,
  type TaskSteps,
} from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import { readPathId } from '#src/app/path-id.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';
import { findTaskProblem } from './find-task-problem.ts';

type OwnedContext = Context<SessionEnvironment>;

const listOpenWith = (withData: WithAppData) =>
  withData({ read: ['tasks'] }, async ({ tasks }, context: OwnedContext) => {
    const open = await tasks.listOpen(findOwner(context));
    return context.json(taskList.parse({ tasks: open }), HttpStatus.Ok);
  });

const listFinishedWith = (withData: WithAppData) =>
  withData({ read: ['tasks'] }, async ({ tasks }, context: OwnedContext) => {
    const finished = await tasks.listFinished(findOwner(context));
    return context.json(taskList.parse({ tasks: finished }), HttpStatus.Ok);
  });

const createWith = (withData: WithAppData) =>
  withData(
    { readWrite: ['tasks'], read: ['projects'] },
    async ({ tasks, projects }, context: JsonContext<NewTask, SessionEnvironment>) => {
      const details = context.req.valid('json');
      const owner = findOwner(context);
      const problem = await findTaskProblem({ owner, tasks, projects }, details);
      if (problem !== undefined) {
        return context.json({ error: problem }, HttpStatus.BadRequest);
      }
      const saved = await tasks.saveTaskOnce(owner, details);
      return saved
        ? context.json(task.parse(saved), HttpStatus.Created)
        : context.json({ error: 'That ID is taken' }, HttpStatus.Conflict);
    },
  );

const answerWith = (context: Context, saved: unknown) =>
  saved === undefined
    ? context.json({ error: 'No such task' }, HttpStatus.NotFound)
    : context.json(task.parse(saved), HttpStatus.Ok);

const updateDetailsWith = (withData: WithAppData) =>
  withData(
    { readWrite: ['tasks'], read: ['projects'] },
    async ({ tasks, projects }, context: JsonContext<TaskDetails, SessionEnvironment>) => {
      const details = { ...context.req.valid('json'), id: readPathId(context) };
      const owner = findOwner(context);
      const problem = await findTaskProblem({ owner, tasks, projects }, details);
      if (problem !== undefined) {
        return context.json({ error: problem }, HttpStatus.BadRequest);
      }
      return answerWith(context, await tasks.updateDetails(owner, details));
    },
  );

const updateStatusWith = (withData: WithAppData) =>
  withData(
    { write: ['tasks'] },
    async ({ tasks }, context: JsonContext<TaskChange, SessionEnvironment>) => {
      const update = { id: readPathId(context), change: context.req.valid('json') };
      return answerWith(context, await tasks.updateStatus(findOwner(context), update));
    },
  );

const createStepsWith = (withData: WithAppData) =>
  withData(
    { write: ['tasks'] },
    async ({ tasks }, context: JsonContext<TaskSteps, SessionEnvironment>) => {
      const details = { ...context.req.valid('json'), id: readPathId(context) };
      return answerWith(context, await tasks.saveStepsOnce(findOwner(context), details));
    },
  );

export const createTaskRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/tasks', listOpenWith(withData))
    .get('/api/tasks/finished', listFinishedWith(withData))
    .post('/api/tasks', validateJsonBody(newTask), createWith(withData))
    .put('/api/tasks/:id', validateJsonBody(taskDetails), updateDetailsWith(withData))
    .post('/api/tasks/:id/steps', validateJsonBody(taskSteps), createStepsWith(withData))
    .post('/api/tasks/:id/changes', validateJsonBody(taskChange), updateStatusWith(withData));
