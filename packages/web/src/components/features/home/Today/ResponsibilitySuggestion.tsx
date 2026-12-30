import type { Responsibility } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { usePanels } from '#src/usePanels.ts';
import type { SuggestionControls } from './today-actions.ts';

interface ResponsibilitySuggestionProperties extends SuggestionControls {
  readonly responsibility: Responsibility;
}

export function ResponsibilitySuggestion({
  responsibility,
  about,
  today,
  actions: { responsibilities },
  skip,
}: ResponsibilitySuggestionProperties) {
  const { panel, leave, switchTo } = usePanels<'defer'>();
  const { title } = responsibility;
  const finish = () => void responsibilities.complete(responsibility, today);
  const delay = (until: string) => {
    leave();
    void responsibilities.update(responsibility, { kind: 'defer', until });
  };
  const choices = [
    { label: 'Not now', isExpanded: panel === 'defer', onPress: switchTo('defer') },
    { label: 'Something else', onPress: skip },
  ];
  const below = (
    <>
      <ButtonRow look="quiet" name={`Actions for ${title}`} subject={title} actions={choices} />
      {panel === 'defer' && <DeferChoices title={title} today={today} defer={delay} />}
    </>
  );
  return (
    <Card name={title} finish={finish} below={below}>
      {about}
    </Card>
  );
}
