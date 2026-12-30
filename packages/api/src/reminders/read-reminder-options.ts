import { hasText } from '@starter/core';
import { createWebPush } from './push.ts';
import type { ReminderOptions } from './reminder-routes.ts';

export function readReminderOptions(
  environment: Readonly<Record<string, string | undefined>>,
): ReminderOptions {
  const privateKey = environment['PUSH_PRIVATE_KEY'];
  const host = environment['VERCEL_PROJECT_PRODUCTION_URL'] ?? 'localhost';
  return {
    cronSecret: environment['CRON_SECRET'],
    push: hasText(privateKey)
      ? createWebPush({ privateKey, subject: `https://${host}` })
      : undefined,
  };
}
