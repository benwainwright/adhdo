import type { Responsibility } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { listActions, listMore, type ResponsibilityCardState } from './list-actions.ts';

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
  const delay = (until: string) => {
    card.run({ kind: 'defer', until });
  };
  const more = { name: `More for ${title}`, subject: title };
  return (
    <>
      <ButtonRow
        name={`Actions for ${title}`}
        subject={title}
        actions={listActions(status, card)}
      />
      {card.panel === 'defer' && <DeferChoices title={title} today={today} defer={delay} />}
      {card.panel === 'more' && <ButtonRow {...more} actions={listMore(card)} />}
    </>
  );
}
