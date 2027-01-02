import { z } from 'zod';
import { createReadingTool, type Tool } from '#src/mcp/tool.ts';

const LISTS = [
  {
    name: 'list_inbox',
    title: 'List the inbox',
    description: 'Things captured but not sorted yet, newest first.',
    path: '/api/inbox',
  },
  {
    name: 'list_notes',
    title: 'List notes',
    description: 'Inbox items kept as notes.',
    path: '/api/notes',
  },
  {
    name: 'list_tasks',
    title: 'List open tasks',
    description:
      'Every open task. dueDate is a real, external deadline. hopedFrom and hopedUntil are only a wish, and are never late. A task isn’t suggested before hopedFrom, or on days missing from allowedDays unless that is empty. deferredUntil hides a task from suggestions until then. dependsOn lists the tasks that have to be done first: one that isn’t in this list is already done.',
    path: '/api/tasks',
  },
  {
    name: 'list_finished_tasks',
    title: 'List finished tasks',
    description: 'Tasks that were done or let go.',
    path: '/api/tasks/finished',
  },
  {
    name: 'list_projects',
    title: 'List projects',
    description: 'Every project and its status. Its steps are the tasks with its projectId.',
    path: '/api/projects',
  },
  {
    name: 'list_responsibilities',
    title: 'List responsibilities',
    description:
      'Things that come round again, counted from lastDoneOn. One that has passed its interval is an opportunity, not overdue.',
    path: '/api/responsibilities',
  },
  {
    name: 'get_weekly_plan',
    title: 'See the weekly plan',
    description: 'The last plan the person approved. Only they can change it, in the app.',
    path: '/api/plans/latest',
  },
  {
    name: 'get_energy',
    title: 'See the last energy check-in',
    description: 'How much energy the person last said they had, and on which day.',
    path: '/api/check-ins/latest',
  },
  {
    name: 'list_energy',
    title: 'List recent energy check-ins',
    description:
      'The last 60 answers about energy, newest first, with the day of each. Useful for noticing which days tend to be tiring.',
    path: '/api/check-ins/recent',
  },
];

export const READING_TOOLS: readonly Tool[] = LISTS.map(({ path, ...details }) =>
  createReadingTool({
    ...details,
    input: z.object({}),
    toRequest: () => ({ method: 'GET', path }),
  }),
);
