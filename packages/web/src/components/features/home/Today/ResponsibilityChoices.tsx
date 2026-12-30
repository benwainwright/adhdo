import { findSkipDate, type Responsibility } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { usePanels } from '#src/usePanels.ts';

interface ResponsibilityChoicesProperties {
  readonly responsibility: Responsibility;
  readonly today: string;
  readonly delay: (until: string) => void;
  readonly showAnother: () => void;
}

export function ResponsibilityChoices(properties: ResponsibilityChoicesProperties) {
  const { responsibility, today, delay, showAnother } = properties;
  const { panel, leave, switchTo } = usePanels<'defer'>();
  const { title } = responsibility;
  const leaveUntil = (until: string) => {
    leave();
    delay(until);
  };
  const skipThisTime = () => {
    leaveUntil(findSkipDate(responsibility, today));
  };
  const choices = [
    { label: 'Do later', isExpanded: panel === 'defer', onPress: switchTo('defer') },
    { label: 'Skip this time', onPress: skipThisTime },
    { label: 'Show another', onPress: showAnother },
  ];
  return (
    <>
      <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={leaveUntil} />}
    </>
  );
}
