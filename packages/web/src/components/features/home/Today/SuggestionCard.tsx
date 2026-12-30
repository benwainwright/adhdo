import type { Clock, Suggestion, SuggestionSource } from '@starter/core';
import { Card } from '#src/components/core/Card/Card.tsx';
import { describeSuggestion } from '#src/components/domain/tasks/describe-suggestion.ts';
import { ProjectSuggestion } from './ProjectSuggestion.tsx';
import { ResponsibilitySuggestion } from './ResponsibilitySuggestion.tsx';
import { TaskSuggestion } from './TaskSuggestion.tsx';
import type { SuggestionControls } from './today-actions.ts';

interface SuggestionButtonsProperties extends SuggestionControls {
  readonly source: SuggestionSource;
}

function SuggestionButtons({ source, ...controls }: SuggestionButtonsProperties) {
  switch (source.kind) {
    case 'task': {
      return <TaskSuggestion {...controls} task={source.task} />;
    }
    case 'responsibility': {
      return <ResponsibilitySuggestion {...controls} responsibility={source.responsibility} />;
    }
    case 'project': {
      return <ProjectSuggestion {...controls} project={source.project} />;
    }
  }
}

interface SuggestionCardProperties extends SuggestionControls {
  readonly suggestion: Suggestion;
  readonly clock: Clock;
}

export function SuggestionCard({ suggestion, clock, ...controls }: SuggestionCardProperties) {
  const { title, source } = suggestion;
  return (
    <Card name={title}>
      <h3>{title}</h3>
      <p>{describeSuggestion(suggestion, clock)}</p>
      <SuggestionButtons {...controls} source={source} />
    </Card>
  );
}
