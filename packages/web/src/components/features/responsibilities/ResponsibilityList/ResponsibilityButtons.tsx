import type { Responsibility } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import { listChoices, listMore, type ResponsibilityCardState } from './list-actions.ts';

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
  if (status !== 'active') {
    const actions = listChoices(status, card);
    return <ButtonRow {...row} name={`Actions for ${title}`} actions={actions} />;
  }
  const delay = (until: string) => {
    card.run({ kind: 'defer', until });
  };
  return (
    <>
      {card.panel === 'defer' && <DeferChoices title={title} today={today} defer={delay} />}
      {card.panel === 'more' && (
        <ButtonRow {...row} name={`More for ${title}`} actions={listMore(card)} />
      )}
    </>
  );
}
