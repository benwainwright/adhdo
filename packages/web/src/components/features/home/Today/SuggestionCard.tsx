import type { Clock, Suggestion } from '@starter/core';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { describeSuggestion } from '#src/components/domain/tasks/describe-suggestion.ts';
import { ProjectSuggestion } from './ProjectSuggestion.tsx';
import { ResponsibilitySuggestion } from './ResponsibilitySuggestion.tsx';
import { TaskSuggestion } from './TaskSuggestion.tsx';
import type { SuggestionControls } from './today-actions.ts';

interface SuggestionCardProperties extends Omit<SuggestionControls, 'about'> {
  readonly suggestion: Suggestion;
  readonly clock: Clock;
}

export function SuggestionCard({ suggestion, clock, ...controls }: SuggestionCardProperties) {
  const { title, source, reason } = suggestion;
  const about = (
    <>
      <h3>{title}</h3>
      <Meta items={[describeSuggestion(suggestion, clock)]} />
    </>
  );
  switch (source.kind) {
    case 'task': {
      const start = { task: source.task, needsStart: reason === 'needs-start' };
      return <TaskSuggestion {...controls} {...start} about={about} />;
    }
    case 'responsibility': {
      const { responsibility } = source;
      return (
        <ResponsibilitySuggestion {...controls} about={about} responsibility={responsibility} />
      );
    }
    case 'project': {
      return <ProjectSuggestion {...controls} about={about} project={source.project} />;
    }
  }
}
