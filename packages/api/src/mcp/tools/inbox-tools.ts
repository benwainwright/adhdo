import {
  capture,
  newResponsibility,
  projectDetails,
  taskDetails,
  type InboxOutcome,
} from '@starter/core';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { createChangingTool, type Tool } from '#src/mcp/tool.ts';

const responsibility = newResponsibility.omit({ id: true });

const outcome = z.discriminatedUnion('kind', [
  z.object({ kind: z.enum(['unprocessed', 'note', 'discarded']) }),
  z.object({ kind: z.literal('task'), task: taskDetails }),
  z.object({ kind: z.literal('project'), project: projectDetails }),
  z.object({ kind: z.literal('responsibility'), responsibility }),
]);

function createOutcome(chosen: z.infer<typeof outcome>): InboxOutcome {
  const id = randomUUID();
  switch (chosen.kind) {
    case 'task': {
      return { kind: 'task', task: { ...chosen.task, id } };
    }
    case 'project': {
      return { kind: 'project', project: { ...chosen.project, id } };
    }
    case 'responsibility': {
      return { kind: 'responsibility', responsibility: { ...chosen.responsibility, id } };
    }
    case 'unprocessed':
    case 'note':
    case 'discarded': {
      return { kind: chosen.kind };
    }
  }
}

export const INBOX_TOOLS: readonly Tool[] = [
  createChangingTool({
    name: 'capture',
    title: 'Add to the inbox',
    description: 'Save something to the inbox in the person’s own words, to be sorted later.',
    input: capture.omit({ id: true }),
    toRequest: (body) => ({ method: 'POST', path: '/api/inbox', body }),
  }),
  createChangingTool({
    name: 'sort_inbox_item',
    title: 'Sort an inbox item',
    description:
      'Turn an inbox item into a task, project or responsibility, keep it as a note or discard it. Only use a dueDate the person gave you. unprocessed puts a note or discarded item back.',
    input: z.object({ id: z.uuid(), outcome }),
    toRequest: ({ id, outcome: chosen }) => ({
      method: 'PUT',
      path: `/api/inbox/${id}/outcome`,
      body: createOutcome(chosen),
    }),
  }),
];
