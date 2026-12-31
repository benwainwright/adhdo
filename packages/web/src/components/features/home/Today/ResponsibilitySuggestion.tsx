import { findSkipDate, type Responsibility } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { usePanels } from '#src/hooks/usePanels.ts';
import { QuietCard } from './QuietCard.tsx';
import type { SuggestionControls } from './today-actions.ts';

interface ResponsibilitySuggestionProperties extends SuggestionControls {
  readonly responsibility: Responsibility;
}

export function ResponsibilitySuggestion(properties: ResponsibilitySuggestionProperties) {
  const { responsibility, about, today, actions, skip, keepPlace } = properties;
  const { panel, leave, switchTo } = usePanels<'defer' | 'more'>();
  const { title } = responsibility;
  const finish = () => {
    keepPlace();
    void actions.responsibilities.complete(responsibility, today);
  };
  const delay = (until: string) => {
    leave();
    void actions.responsibilities.update(responsibility, { kind: 'defer', until });
  };
  const skipThisTime = () => {
    delay(findSkipDate(responsibility, today));
  };
  const more = [
    { label: 'Do later', onPress: switchTo('defer') },
    { label: 'Skip this time', onPress: skipThisTime },
  ];
  const quiet = { title, about, finish, skip, isOpen: panel === 'more' };
  return (
    <QuietCard {...quiet} switchMore={switchTo('more')}>
      {panel === 'more' && (
        <ButtonRow look="quiet" name={`More for ${title}`} subject={title} actions={more} />
      )}
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={delay} />}
    </QuietCard>
  );
}
