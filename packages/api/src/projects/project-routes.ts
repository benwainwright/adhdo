import {
  newProject,
  project,
  projectChange,
  projectDetails,
  projectList,
  type NewProject,
  type ProjectChange,
  type ProjectDetails,
} from '@starter/core';
import { Hono, type Context } from 'hono';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import { readPathId } from '#src/app/path-id.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';

const listWith = (withData: WithAppData) =>
  withData(
    { read: ['projects', 'tasks'] },
    async ({ projects }, context: Context<SessionEnvironment>) => {
      const listed = await projects.listProjects(findOwner(context));
      return context.json(projectList.parse({ projects: listed }), HttpStatus.Ok);
    },
  );

const createWith = (withData: WithAppData) =>
  withData(
    { write: ['projects'] },
    async ({ projects }, context: JsonContext<NewProject, SessionEnvironment>) => {
      const saved = await projects.saveProjectOnce(findOwner(context), context.req.valid('json'));
      return saved
        ? context.json(project.parse(saved), HttpStatus.Created)
        : context.json({ error: 'That ID is taken' }, HttpStatus.Conflict);
    },
  );

const answerWith = (context: Context, saved: unknown) =>
  saved === undefined
    ? context.json({ error: 'No such project' }, HttpStatus.NotFound)
    : context.json(project.parse(saved), HttpStatus.Ok);

const updateDetailsWith = (withData: WithAppData) =>
  withData(
    { write: ['projects'] },
    async ({ projects }, context: JsonContext<ProjectDetails, SessionEnvironment>) => {
      const details = { ...context.req.valid('json'), id: readPathId(context) };
      return answerWith(context, await projects.updateDetails(findOwner(context), details));
    },
  );

const updateStatusWith = (withData: WithAppData) =>
  withData(
    { write: ['projects'] },
    async ({ projects }, context: JsonContext<ProjectChange, SessionEnvironment>) => {
      const change = { ...context.req.valid('json'), id: readPathId(context) };
      return answerWith(context, await projects.updateStatus(findOwner(context), change));
    },
  );

export const createProjectRoutes = (withData: WithAppData) =>
  new Hono()
    .get('/api/projects', listWith(withData))
    .post('/api/projects', validateJsonBody(newProject), createWith(withData))
    .put('/api/projects/:id', validateJsonBody(projectDetails), updateDetailsWith(withData))
    .post('/api/projects/:id/changes', validateJsonBody(projectChange), updateStatusWith(withData));
