import { findLocalDate } from '@starter/core';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { InboxReminder } from '#src/components/domain/inbox/InboxReminder.tsx';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import { WeekCheckIn } from '#src/components/domain/week/WeekCheckIn/WeekCheckIn.tsx';
import type { Welcome as WelcomeState } from '#src/data/home/useWelcome.ts';
import { CheckIn } from './CheckIn.tsx';
import { Menu } from './Menu.tsx';
import { QuietDay } from './QuietDay.tsx';
import { RemindedCard } from './RemindedCard.tsx';
import type { TodayData } from './today-actions.ts';
import styles from './Today.module.css';
import { TodayCalendar, type TodayCalendarProperties } from './TodayCalendar.tsx';
import type { MenuOptions } from './useMenu.ts';
import { useQuietDay } from './useQuietDay.ts';
import { Welcome } from './Welcome.tsx';

interface TodayPlanProperties
  extends Omit<MenuOptions, 'answer' | 'freeMinutes'>, TodayCalendarProperties {
  readonly welcome: WelcomeState;
  readonly inboxCount: number;
}

function TodayPlan(properties: TodayPlanProperties) {
  const { welcome, availability, commitments, inboxCount, ...menu } = properties;
  const { data, clock, actions } = menu;
  const today = findLocalDate(clock.now, clock.timeZone);
  const answer = data.checkIn?.on === today ? data.checkIn : undefined;
  const { quiet, showAnyway } = useQuietDay(availability, answer !== undefined);
  const freeMinutes = availability.kind === 'free' ? availability.minutes : undefined;
  return (
    <>
      <RemindedCard {...menu} answer={answer} />
      {quiet ? (
        <QuietDay kind={quiet} showAnyway={showAnyway} />
      ) : (
        <CheckIn today={today} answer={answer} save={actions.answer} />
      )}
      <Welcome data={data} clock={clock} welcome={welcome} save={actions.plans.save} />
      <DeadlineRisks {...data} clock={clock} actions={actions.tasks} />
      <TodayCalendar {...{ availability, commitments, clock }} isLongDay={menu.isLongDay} />
      {answer && answer.energy !== 'rest' && (
        <>
          <WeekCheckIn record={data} clock={clock} update={actions.plans.update} />
          <Menu {...menu} answer={answer} freeMinutes={freeMinutes} />
          <InboxReminder count={inboxCount} />
        </>
      )}
    </>
  );
}

export interface TodayProperties extends Omit<TodayPlanProperties, 'data'> {
  readonly state: Loadable<TodayData>;
  readonly notice: NoticeProperties;
  readonly retry: () => void;
}

export function Today({ state, notice, retry, ...plan }: TodayProperties) {
  return (
    <div className={styles['today']}>
      <Notice {...notice} />
      {state.kind === 'ready' ? (
        <TodayPlan {...plan} data={state.data} />
      ) : (
        <LoadStatus kind={state.kind} what="today" retry={retry} />
      )}
    </div>
  );
}
