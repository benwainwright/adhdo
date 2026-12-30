import { z } from 'zod';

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
