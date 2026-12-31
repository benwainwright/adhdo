import { listFullDays } from '#src/calendar/availability.ts';
import { findGentleSuggestion } from '#src/suggestions/gentle.ts';
import { listDeadlinesToMention, type ReminderFacts, type ReminderKind } from './reminders.ts';

export interface ReminderMessage {
  readonly title: string;
  readonly body: string;
  readonly url: string;
}

const WEEKLY = {
  title: 'Shall we look at the week?',
  body: 'It only takes a few minutes, and a small plan is plenty.',
  url: '/week',
};

const MIDWEEK = {
  title: 'Got a little energy?',
  body: 'Let’s find one manageable thing. Resting is a fine answer too.',
  url: '/',
};

const INBOX = {
  title: 'Some thoughts are safe in your inbox',
  body: 'Sort two or three if you like. The rest can wait.',
  url: '/inbox',
};

const RESTART = {
  title: 'There’s nothing to catch up on',
  body: 'Whenever you’re ready, start fresh with one small thing.',
  url: '/',
};

const UNNAMED_DEADLINE = 'Have a look when you can. There may be a small first step.';

function describeDaysLeft(daysLeft: number) {
  if (daysLeft === 0) {
    return 'today';
  }
  return daysLeft === 1 ? 'tomorrow' : `in ${String(daysLeft)} days`;
}

function describeDeadlines(facts: ReminderFacts) {
  const [first, ...others] = listDeadlinesToMention(facts);
  if (first === undefined || !facts.preferences.showsNames) {
    return UNNAMED_DEADLINE;
  }
  const sentence = `“${first.task.title}” is due ${describeDaysLeft(first.daysLeft)}`;
  return others.length === 0
    ? `${sentence}.`
    : `${sentence}, and there’s ${String(others.length)} more to look at.`;
}

const describeLength = (minutes: number) =>
  `about ${String(minutes)} ${minutes === 1 ? 'minute' : 'minutes'}`;

function describeMidweek(facts: ReminderFacts): ReminderMessage {
  const workload = { ...facts, fullDays: listFullDays(facts) };
  const suggestion = findGentleSuggestion(workload, facts.clock);
  if (suggestion === undefined) {
    return MIDWEEK;
  }
  const { id, title, estimateMinutes: minutes } = suggestion;
  const name = facts.preferences.showsNames ? `“${title}”` : 'One small thing';
  const fit = minutes === null ? 'might suit' : `would take ${describeLength(minutes)}`;
  return {
    title: MIDWEEK.title,
    body: `${name} ${fit}. Resting is a fine answer too.`,
    url: `/?suggest=${id}`,
  };
}

export function describeReminder(kind: ReminderKind, facts: ReminderFacts): ReminderMessage {
  switch (kind) {
    case 'weekly': {
      return WEEKLY;
    }
    case 'midweek': {
      return describeMidweek(facts);
    }
    case 'inbox': {
      return INBOX;
    }
    case 'restart': {
      return RESTART;
    }
    case 'deadline': {
      return { title: 'A real deadline is close', body: describeDeadlines(facts), url: '/' };
    }
  }
}
