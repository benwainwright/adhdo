import { listFullDays } from '#src/calendar/availability.ts';
import { findLocalDate } from '#src/dates.ts';
import { findWeekCheck, type WeekCheck } from '#src/planning/week-check-in.ts';
import { findGentleSuggestion } from '#src/suggestions/gentle.ts';
import type { Suggestion } from '#src/suggestions/suggestions.ts';
import { listRecentlyFinished } from '#src/work/review.ts';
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

const describeCount = (count: number) => `${String(count)} ${count === 1 ? 'thing' : 'things'}`;

function describeSuggested(
  { id, title, estimateMinutes: minutes }: Suggestion,
  { showsNames }: ReminderFacts['preferences'],
) {
  const name = showsNames ? `“${title}”` : 'One small thing';
  const fit = minutes === null ? 'might suit' : `would take ${describeLength(minutes)}`;
  return { text: `${name} ${fit}`, url: `/?suggest=${id}` };
}

function describeSmallThing(facts: ReminderFacts) {
  const workload = { ...facts, fullDays: listFullDays(facts) };
  const suggestion = findGentleSuggestion(workload, facts.clock);
  return suggestion && describeSuggested(suggestion, facts.preferences);
}

function describeProgress({ moved, total }: WeekCheck): ReminderMessage {
  return {
    title: 'How’s the week going?',
    body:
      moved.length === 0
        ? 'If it’s turned out fuller than you hoped, let’s make it smaller.'
        : `${String(moved.length)} of ${String(total)} done or moving. Keep it, make it smaller or add to it.`,
    url: '/week',
  };
}

function describeWrapUp({ moved }: WeekCheck): ReminderMessage {
  const start =
    moved.length === 0 ? 'A quiet one is fine.' : `You moved ${describeCount(moved.length)} along.`;
  return {
    title: 'That’s nearly the week',
    body: `${start} Is there anything to carry on with?`,
    url: '/week',
  };
}

function describeWeek(facts: ReminderFacts) {
  const { now, timeZone } = facts.clock;
  const check = findWeekCheck(facts, findLocalDate(now, timeZone));
  return check?.moment === 'progress' ? describeProgress(check) : check && describeWrapUp(check);
}

function describeMidweek(facts: ReminderFacts): ReminderMessage {
  const small = describeSmallThing(facts);
  return small === undefined
    ? MIDWEEK
    : { ...MIDWEEK, body: `${small.text}. Resting is a fine answer too.`, url: small.url };
}

function describeRestart(facts: ReminderFacts): ReminderMessage {
  const small = describeSmallThing(facts);
  return small === undefined
    ? RESTART
    : { ...RESTART, body: `${small.text}, if you’d like a way back in.`, url: small.url };
}

function describeWeekly({ finished, ...facts }: ReminderFacts): ReminderMessage {
  const { length } = listRecentlyFinished({ ...facts, tasks: finished }, facts.clock);
  return length === 0
    ? WEEKLY
    : {
        ...WEEKLY,
        body: `You finished ${describeCount(length)} this week. Let’s see what fits next.`,
      };
}

export function describeReminder(kind: ReminderKind, facts: ReminderFacts): ReminderMessage {
  switch (kind) {
    case 'weekly': {
      return describeWeekly(facts);
    }
    case 'midweek': {
      return describeWeek(facts) ?? describeMidweek(facts);
    }
    case 'inbox': {
      return describeWeek(facts) ?? INBOX;
    }
    case 'restart': {
      return describeRestart(facts);
    }
    case 'deadline': {
      return { title: 'A real deadline is close', body: describeDeadlines(facts), url: '/' };
    }
  }
}
