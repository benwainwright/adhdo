import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';
import {
  useResponsibilitySuggestion,
  type ResponsibilitySuggestionOptions,
} from './useResponsibilitySuggestion.ts';

export function ResponsibilitySuggestion(options: ResponsibilitySuggestionOptions) {
  const suggestion = useResponsibilitySuggestion(options);
  const { responsibility, about, today, skip } = options;
  const { title } = responsibility;
  const { delay, leave } = suggestion;
  const other = [{ label: 'Show another', onPress: skip }];
  const below = (
    <>
      <ButtonRow look="quiet" name={`Instead of ${title}`} subject={title} actions={other} />
      {suggestion.isPuttingOff && (
        <DeferChoices {...{ title, today }} defer={delay} close={leave} />
      )}
    </>
  );
  return (
    <ActionMenu subject={title} actions={suggestion.menu}>
      {(more) => (
        <Card name={title} finish={suggestion.finish} aside={more} below={below}>
          {about}
        </Card>
      )}
    </ActionMenu>
  );
}
