import { findLocalDate, listCandidates } from '@starter/core';
import { Part } from '#src/components/core/Part/Part.tsx';
import { SuggestionCard } from './SuggestionCard.tsx';
import type { SavedAnswer } from './today-actions.ts';
import type { MenuOptions } from './useMenu.ts';

interface RemindedCardProperties extends Omit<MenuOptions, 'answer' | 'freeMinutes'> {
  readonly answer: SavedAnswer | undefined;
}

export function RemindedCard(properties: RemindedCardProperties) {
  const { data, clock, session, reminded, actions, answer } = properties;
  const suggestion = listCandidates(data, clock).find(({ id }) => id === reminded.id);
  if (suggestion === undefined || answer?.energy === 'rest') {
    return null;
  }
  const today = findLocalDate(clock.now, clock.timeZone);
  const skip = () => {
    session.reject(suggestion.id);
    reminded.close();
  };
  const keepPlace = () => {
    if (answer !== undefined) {
      session.finish({ on: today, checkInId: answer.id }, { id: suggestion.id, minutes: 0 });
    }
    reminded.close();
  };
  return (
    <Part name="From your reminder">
      <SuggestionCard {...{ suggestion, clock, today, actions, skip, keepPlace }} />
    </Part>
  );
}
