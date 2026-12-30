import { z } from 'zod';
import { newProject } from './projects.ts';
import { newResponsibility } from './responsibilities.ts';
import { newTask } from './tasks.ts';

export const LONGEST_CAPTURE = 2000;

export const capture = z.object({
  id: z.uuid(),
  text: z.string().trim().min(1).max(LONGEST_CAPTURE),
});
export type Capture = z.infer<typeof capture>;

export const inboxItem = z.object({
  id: z.uuid(),
  text: z.string(),
  createdAt: z.iso.datetime(),
});
export type InboxItem = z.infer<typeof inboxItem>;

export const inboxList = z.object({ items: z.array(inboxItem) });

export const inboxOutcome = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('unprocessed') }),
  z.object({ kind: z.literal('note') }),
  z.object({ kind: z.literal('discarded') }),
  z.object({ kind: z.literal('task'), task: newTask }),
  z.object({ kind: z.literal('project'), project: newProject }),
  z.object({ kind: z.literal('responsibility'), responsibility: newResponsibility }),
]);
export type InboxOutcome = z.infer<typeof inboxOutcome>;
