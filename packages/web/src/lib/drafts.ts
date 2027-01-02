import { z } from 'zod';

const taskDraft = z.object({
  title: z.string().default(''),
  notes: z.string().default(''),
  projectId: z.uuid().nullable().default(null),
  inboxId: z.uuid().optional(),
});
export type TaskDraft = z.input<typeof taskDraft>;

const projectDraft = z.object({
  title: z.string().default(''),
  outcome: z.string().default(''),
  inboxId: z.uuid().optional(),
});
export type ProjectDraft = z.input<typeof projectDraft>;

export function parseTaskDraft(carried: unknown) {
  const draft = taskDraft.safeParse(carried);
  return draft.success ? draft.data : taskDraft.parse({});
}

export function parseProjectDraft(carried: unknown) {
  const draft = projectDraft.safeParse(carried);
  return draft.success ? draft.data : projectDraft.parse({});
}
