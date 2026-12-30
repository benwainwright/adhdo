import {
  completion,
  newResponsibility,
  responsibilityChange,
  responsibilityDetails,
} from '@starter/core';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { createChangingTool, type Tool } from '#src/mcp/tool.ts';

const id = z.uuid();
const PATH = '/api/responsibilities';

export const RESPONSIBILITY_TOOLS: readonly Tool[] = [
  createChangingTool({
    name: 'create_responsibility',
    title: 'Add a responsibility',
    description: 'Add something that comes round again, about every intervalDays.',
    input: z.object({ responsibility: newResponsibility.omit({ id: true }) }),
    toRequest: ({ responsibility }) => ({
      method: 'POST',
      path: PATH,
      body: { ...responsibility, id: randomUUID() },
    }),
  }),
  createChangingTool({
    name: 'update_responsibility',
    title: 'Edit a responsibility',
    description: 'Replace a responsibility’s details. Pass all of them.',
    input: z.object({ id, responsibility: responsibilityDetails }),
    toRequest: (given) => ({
      method: 'PUT',
      path: `${PATH}/${given.id}`,
      body: given.responsibility,
    }),
  }),
  createChangingTool({
    name: 'change_responsibility',
    title: 'Pause, resume or defer a responsibility',
    description: 'pause, resume or archive it, or defer it until a date.',
    input: z.object({ id, change: responsibilityChange }),
    toRequest: ({ change, ...given }) => ({
      method: 'POST',
      path: `${PATH}/${given.id}/changes`,
      body: change,
    }),
  }),
  createChangingTool({
    name: 'complete_responsibility',
    title: 'Record that a responsibility was done',
    description: 'Record the day it was done. It comes round again counted from that day.',
    input: completion.extend({ id }),
    toRequest: ({ on, ...given }) => ({
      method: 'PUT',
      path: `${PATH}/${given.id}/completions/${randomUUID()}`,
      body: { on },
    }),
  }),
];
