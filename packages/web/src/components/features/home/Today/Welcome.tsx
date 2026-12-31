import { findCurrentPlan, findLocalDate, type Clock, type Workload } from '@starter/core';
import { Link } from 'react-router';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import type { Welcome as WelcomeState } from '#src/data/home/useWelcome.ts';
import type { PlanActions } from '#src/data/week/plan-actions.ts';
import { prepareSmallPlan } from './prepare-small-plan.ts';

interface WelcomeProperties {
  readonly data: Workload;
  readonly clock: Clock;
  readonly welcome: WelcomeState;
  readonly save: PlanActions['save'];
}

export function Welcome({ data, clock, welcome, save }: WelcomeProperties) {
  const today = findLocalDate(clock.now, clock.timeZone);
  if (!welcome.isWelcoming || findCurrentPlan(data.plan ?? null, today) !== undefined) {
    return null;
  }
  const plan = prepareSmallPlan(data, clock);
  const choose = { label: 'Pick a couple of small things for me', onPress: () => void save(plan) };
  const actions = [
    ...(plan.objectives.length > 0 ? [choose] : []),
    { label: 'Just carry on', onPress: welcome.close },
  ];
  return (
    <Part isFramed name="Welcome back">
      <p>
        There’s nothing to catch up on. If you’d like a fresh start,{' '}
        <Link to="/week">plan a small week</Link>.
      </p>
      <ButtonRow name="Or" actions={actions} />
    </Part>
  );
}
