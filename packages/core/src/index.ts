import { z } from 'zod';

export const greeting = z.object({ message: z.string().trim().min(1) });
export type Greeting = z.infer<typeof greeting>;

export const hasText = (value: string | undefined): value is string =>
  value !== undefined && value.length > 0;

export const REVALIDATE_CACHE_CONTROL = 'private, no-cache';

export const settings = z.object({ heading: z.string().trim().min(1) });

export {
  account,
  accountList,
  credentials,
  registration,
  session,
  SHORTEST_PASSWORD,
  type Account,
  type Credentials,
} from './accounts.ts';

export {
  capture,
  inboxItem,
  inboxList,
  LONGEST_CAPTURE,
  type Capture,
  type InboxItem,
} from './inbox.ts';
