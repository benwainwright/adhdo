import { findLocalDate } from '@starter/core';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import { CheckIn } from './CheckIn.tsx';
import { Menu } from './Menu.tsx';
import type { TodayData } from './today-actions.ts';
import styles from './Today.module.css';
import type { MenuOptions } from './useMenu.ts';

type TodayPlanProperties = Omit<MenuOptions, 'answer'>;

function TodayPlan({ data, clock, actions, session }: TodayPlanProperties) {
  const today = findLocalDate(clock.now, clock.timeZone);
  const answer = data.checkIn?.on === today ? data.checkIn : undefined;
  const menu = { data, clock, actions, session };
  return (
    <>
      <DeadlineRisks tasks={data.tasks} clock={clock} actions={actions.tasks} />
      <CheckIn today={today} answer={answer} save={actions.answer} />
      {answer && answer.energy !== 'rest' && <Menu {...menu} answer={answer} />}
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
