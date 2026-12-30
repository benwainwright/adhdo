import { projectChange, projectDetails } from '@starter/core';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { createChangingTool, type Tool } from '#src/mcp/tool.ts';

const id = z.uuid();

export const PROJECT_TOOLS: readonly Tool[] = [
  createChangingTool({
    name: 'create_project',
    title: 'Add a project',
    description:
      'Add a project for something that takes several steps. outcome says what finished looks like. Two or three active projects are enough for most people.',
    input: z.object({ project: projectDetails }),
    toRequest: ({ project }) => ({
      method: 'POST',
      path: '/api/projects',
      body: { ...project, id: randomUUID() },
    }),
  }),
  createChangingTool({
    name: 'update_project',
    title: 'Edit a project',
    description: 'Replace a project’s details. Pass all of them.',
    input: z.object({ id, project: projectDetails }),
    toRequest: (given) => ({
      method: 'PUT',
      path: `/api/projects/${given.id}`,
      body: given.project,
    }),
  }),
  createChangingTool({
    name: 'change_project',
    title: 'Pause, resume or finish a project',
    description:
      'pause it (its tasks leave the suggestions, and nothing is lost), resume it, keep it when asked whether it still matters, complete it or archive it.',
    input: z.object({ id, change: projectChange }),
    toRequest: ({ change, ...given }) => ({
      method: 'POST',
      path: `/api/projects/${given.id}/changes`,
      body: change,
    }),
  }),
];
