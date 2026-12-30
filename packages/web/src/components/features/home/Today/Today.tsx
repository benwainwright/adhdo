import { findCurrentPlan, findLocalDate } from '@starter/core';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import type { Welcome as WelcomeState } from '#src/useWelcome.ts';
import { CheckIn } from './CheckIn.tsx';
import { Menu } from './Menu.tsx';
import type { TodayData } from './today-actions.ts';
import styles from './Today.module.css';
import type { MenuOptions } from './useMenu.ts';
import { Welcome } from './Welcome.tsx';

interface TodayPlanProperties extends Omit<MenuOptions, 'answer'> {
  readonly welcome: WelcomeState;
}

function TodayPlan({ welcome, ...menu }: TodayPlanProperties) {
  const { data, clock, actions } = menu;
  const today = findLocalDate(clock.now, clock.timeZone);
  const answer = data.checkIn?.on === today ? data.checkIn : undefined;
  const isUnplanned = findCurrentPlan(data.plan ?? null, today) === undefined;
  return (
    <>
      {welcome.isWelcoming && isUnplanned && <Welcome close={welcome.close} />}
      <DeadlineRisks tasks={data.tasks} clock={clock} actions={actions.tasks} />
      <CheckIn today={today} answer={answer} save={actions.answer} />
      {answer && answer.energy !== 'rest' && (
        <>
          <Menu {...menu} answer={answer} />
          <SecondLook data={data} clock={clock} most={1} actions={actions} />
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
