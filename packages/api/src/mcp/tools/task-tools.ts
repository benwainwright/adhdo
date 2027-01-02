import { MOST_STEPS, taskChange, taskDetails } from '@starter/core';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { createChangingTool, type Tool } from '#src/mcp/tool.ts';

const id = z.uuid();
const step = z.string().trim().min(1);

export const TASK_TOOLS: readonly Tool[] = [
  createChangingTool({
    name: 'create_task',
    title: 'Add a task',
    description:
      'Add a task. dueDate is only for a real deadline that someone else set. Use hopedFrom and hopedUntil for when the person would like to do it: it isn’t suggested before hopedFrom, and comes up sooner once that day arrives. Use allowedDays when it only suits some days of the week, such as weekdays. Leave it empty for any day. Use dependsOn, a list of task IDs, when it can’t be started until those tasks are done: it stays hidden until then.',
    input: z.object({ task: taskDetails }),
    toRequest: ({ task }) => ({
      method: 'POST',
      path: '/api/tasks',
      body: { ...task, id: randomUUID() },
    }),
  }),
  createChangingTool({
    name: 'update_task',
    title: 'Edit a task',
    description: 'Replace a task’s details. Pass all of them, as anything left out is cleared.',
    input: z.object({ id, task: taskDetails }),
    toRequest: (given) => ({ method: 'PUT', path: `/api/tasks/${given.id}`, body: given.task }),
  }),
  createChangingTool({
    name: 'change_task',
    title: 'Finish, defer or let go of a task',
    description:
      'complete it, archive it (let it go), mark it as wait (waiting on someone), reopen it, defer it until a date (or null for someday), or keep it when asked whether it still matters. When someone says what got in the way, add it as the obstacle (too-big, unclear, tiring, no-time or dreaded), which decides when the task is suggested next.',
    input: z.object({ id, change: taskChange }),
    toRequest: ({ change, ...given }) => ({
      method: 'POST',
      path: `/api/tasks/${given.id}/changes`,
      body: change,
    }),
  }),
  createChangingTool({
    name: 'split_task',
    title: 'Break a task down',
    description:
      'Replace a task with smaller steps, each a concrete thing that can be done alone. Suggest the steps to the person first.',
    input: z.object({ id, steps: z.array(step).min(1).max(MOST_STEPS) }),
    toRequest: ({ steps, ...given }) => ({
      method: 'POST',
      path: `/api/tasks/${given.id}/steps`,
      body: { steps: steps.map((title) => ({ id: randomUUID(), title })) },
    }),
  }),
];
