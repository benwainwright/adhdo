import {
  DEFAULT_TIME_ZONE,
  describeReminder,
  findQuietEnd,
  isWantedReminder,
  listReminders,
  type Clock,
  type ReminderFacts,
} from '@starter/core';
import type { AppData } from '#src/data/app-data.ts';
import {
  MOST_ATTEMPTS,
  type NotificationUpdate,
  type StoredNotification,
} from '#src/data/notifications-repository.ts';
import type { Delivery, Push } from './push.ts';
import { readFacts } from './read-facts.ts';

interface Job {
  readonly data: AppData;
  readonly push: Push;
  readonly clock: Clock;
}

const FIRST_DELAY_MS = 300_000;

function describeOutcome(
  deliveries: readonly Delivery[],
  { attempts, now }: { attempts: number; now: Date },
): NotificationUpdate {
  if (deliveries.some(({ kind }) => kind === 'sent')) {
    return { state: 'sent', sentAt: now, lastError: null };
  }
  const failure = deliveries.find((delivery) => delivery.kind === 'failed');
  if (!failure) {
    return { state: 'failed', lastError: 'No device to send it to' };
  }
  const lastError = failure.error;
  return attempts >= MOST_ATTEMPTS
    ? { state: 'failed', lastError }
    : {
        state: 'pending',
        dueAt: new Date(now.getTime() + FIRST_DELAY_MS * 2 ** attempts),
        lastError,
      };
}

async function sendToDevices(
  { data, push }: Job,
  { ownerId, message }: { ownerId: string; message: object },
) {
  const devices = await data.pushDevices.listDevices(ownerId);
  return Promise.all(
    devices.map(async (device) => {
      const delivery = await push.send(device, message);
      if (delivery.kind === 'gone') {
        await data.pushDevices.deleteDevice(ownerId, device.id);
      }
      return delivery;
    }),
  );
}

function findDelay({ kind }: StoredNotification, { preferences, clock }: ReminderFacts) {
  const isAllowed = kind === 'deadline' && preferences.deadlinesIgnoreQuiet;
  return isAllowed ? undefined : findQuietEnd(preferences, clock);
}

async function sendReminder(job: Job, reminder: StoredNotification): Promise<NotificationUpdate> {
  const { id, ownerId, kind, attempts } = reminder;
  const facts = await readFacts(job.data, { ownerId, clock: job.clock });
  if (!isWantedReminder(kind, facts)) {
    return { state: 'skipped' };
  }
  const quietEnd = findDelay(reminder, facts);
  if (quietEnd) {
    return { state: 'pending', dueAt: quietEnd, attempts: attempts - 1 };
  }
  const message = { ...describeReminder(kind, facts), card: kind, id };
  const deliveries = await sendToDevices(job, { ownerId, message });
  return describeOutcome(deliveries, { attempts, now: job.clock.now });
}

async function planFor({ data, clock }: Job, ownerId: string) {
  const reminders = listReminders(await readFacts(data, { ownerId, clock }));
  await data.notifications.saveRemindersOnce(ownerId, { reminders, now: clock.now });
}

export async function runReminders({ data, push, now }: { data: AppData; push: Push; now: Date }) {
  const job = { data, push, clock: { now, timeZone: DEFAULT_TIME_ZONE } };
  const owners = await data.pushDevices.listOwners();
  const plans = await Promise.allSettled(owners.map((ownerId) => planFor(job, ownerId)));
  const claimed = await data.notifications.updateToClaimed(now);
  const sends = await Promise.allSettled(
    claimed.map(async (reminder) => {
      const outcome = await sendReminder(job, reminder);
      await data.notifications.updateOutcome(reminder.id, outcome);
      return outcome.state;
    }),
  );
  const sent = sends.filter((each) => each.status === 'fulfilled' && each.value === 'sent');
  const failures = [...plans, ...sends].filter(({ status }) => status === 'rejected');
  return { sent: sent.length, failures: failures.length };
}
