import type { Responsibility } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { listChoices, type ResponsibilityCardState } from './list-actions.ts';

interface ResponsibilityButtonsProperties {
  readonly responsibility: Responsibility;
  readonly today: string;
  readonly card: ResponsibilityCardState;
}

export function ResponsibilityButtons({
  responsibility: { title, status },
  today,
  card,
}: ResponsibilityButtonsProperties) {
  const row = { look: 'quiet' as const, subject: title };
  const choices = listChoices(status, card);
  const delay = (until: string) => {
    card.run({ kind: 'defer', until });
  };
  return (
    <>
      {choices.length > 0 && <ButtonRow {...row} name={`Next for ${title}`} actions={choices} />}
      {card.panel === 'defer' && (
        <DeferChoices {...{ title, today }} defer={delay} close={card.leave} />
      )}
    </>
  );
}
