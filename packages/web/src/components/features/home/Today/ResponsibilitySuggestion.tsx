import type { Responsibility } from '@starter/core';
import { Card } from '#src/components/core/Card/Card.tsx';
import { ResponsibilityChoices } from './ResponsibilityChoices.tsx';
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
  keepPlace,
}: ResponsibilitySuggestionProperties) {
  const finish = () => {
    keepPlace();
    void responsibilities.complete(responsibility, today);
  };
  const delay = (until: string) =>
    void responsibilities.update(responsibility, { kind: 'defer', until });
  const choices = { responsibility, today, delay, showAnother: skip };
  return (
    <Card
      name={responsibility.title}
      finish={finish}
      below={<ResponsibilityChoices {...choices} />}
    >
      {about}
    </Card>
  );
}
