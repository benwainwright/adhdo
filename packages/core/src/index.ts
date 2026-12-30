import { z } from 'zod';

export const hasText = (value: string | undefined): value is string =>
  value !== undefined && value.length > 0;

export const REVALIDATE_CACHE_CONTROL = 'private, no-cache';

export const recordId = z.uuid();

export const settings = z.object({ heading: z.string().trim().min(1) });

export {
  accessKey,
  accessKeyList,
  createdAccessKey,
  KEY_ACCESS,
  keyAccess,
  LONGEST_KEY_NAME,
  newAccessKey,
  type AccessKey,
  type KeyAccess,
  type NewAccessKey,
} from './access-keys.ts';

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
  CALENDAR_DAYS,
  countFreeDays,
  describeAvailability,
  listFullDays,
  type Availability,
} from './availability.ts';

export {
  busyTime,
  calendarStatus,
  findBusyEnd,
  listCommitments,
  NO_CALENDAR,
  type BusyTime,
  type CalendarStatus,
} from './calendar.ts';

export { listCandidates, listPlanCandidates } from './candidates.ts';

export {
  CHECK_IN_KINDS,
  ENERGIES,
  latestCheckIn,
  newCheckIn,
  type Energy,
  type NewCheckIn,
} from './check-ins.ts';

export { findDeadlineRisks, findNextStep, isWorthStarting } from './deadlines.ts';

export { countDeferrals, DEFERRALS_BEFORE_ASKING } from './deferrals.ts';

export { DAYS_AWAY, engagement, isReturning, type Engagement } from './engagement.ts';

export { listStuck, listStuckOrAside, type StuckItem } from './stuck.ts';

export { chooseMenu, LONGEST_MENU, type Capacity } from './menu.ts';

export {
  findCurrentPlan,
  findPlanWeek,
  latestPlan,
  MODES,
  MOST_OBJECTIVES,
  planDetails,
  planWeek,
  weeklyPlan,
  type Mode,
  type Objective,
  type PlanDetails,
  type WeeklyPlan,
} from './plans.ts';

export {
  HIGHEST_PROJECT_LIMIT,
  LONGEST_ABSENCE,
  preferences,
  USUAL_PREFERENCES,
  type Preferences,
} from './preferences.ts';

export {
  newPushDevice,
  pushDevice,
  pushStatus,
  type NewPushDevice,
  type PushDevice,
  type PushStatus,
} from './push.ts';

export { findQuietEnd } from './quiet-hours.ts';

export { describeReminder, type ReminderMessage } from './reminder-messages.ts';

export {
  isPaused,
  isWantedReminder,
  listReminders,
  REMINDER_KINDS,
  type Reminder,
  type ReminderFacts,
  type ReminderKind,
} from './reminders.ts';

export {
  findMenuSize,
  isKeptSmall,
  listPlannedItems,
  preparePlan,
  type PlannedItem,
} from './proposals.ts';

export { listRecentlyFinished } from './review.ts';

export type { Reason, Suggestion, SuggestionSource, Workload } from './suggestions.ts';

export {
  addDays,
  countDaysBetween,
  DEFAULT_TIME_ZONE,
  findInstant,
  findLocalDate,
  findLocalTime,
  WEEKDAYS,
  type Weekday,
} from './dates.ts';

export {
  capture,
  inboxItem,
  inboxList,
  inboxOutcome,
  isInboxWaiting,
  LONGEST_CAPTURE,
  type Capture,
  type InboxItem,
  type InboxOutcome,
} from './inbox.ts';

export {
  findProjectStatus,
  findSteps,
  isMissingStep,
  MOST_ACTIVE_PROJECTS,
  newProject,
  project,
  projectChange,
  projectDetails,
  projectList,
  PROJECT_STATUSES,
  type NewProject,
  type Project,
  type ProjectChange,
  type ProjectDetails,
} from './projects.ts';

export {
  completion,
  describeResponsibilityState,
  findNextDate,
  findSkipDate,
  isOpportunity,
  LONGEST_INTERVAL,
  newResponsibility,
  responsibility,
  responsibilityChange,
  responsibilityDetails,
  responsibilityList,
  RESPONSIBILITY_STATUSES,
  type Completion,
  type NewResponsibility,
  type Responsibility,
  type ResponsibilityChange,
  type ResponsibilityDetails,
} from './responsibilities.ts';

export {
  EFFORTS,
  hasMissedDeadline,
  IMPORTANCES,
  LONGEST_ESTIMATE,
  LONGEST_NOTES,
  LONGEST_TITLE,
  MOST_STEPS,
  newTask,
  task,
  taskChange,
  taskDetails,
  taskList,
  taskSteps,
  TASK_STATUSES,
  type Clock,
  type NewTask,
  type Task,
  type TaskChange,
  type TaskDetails,
  type TaskSteps,
} from './tasks.ts';
