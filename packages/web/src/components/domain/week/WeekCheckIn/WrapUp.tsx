import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { CheckField } from '#src/components/core/CheckField/CheckField.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { describeOutcome } from './describe-week.ts';
import type { AnsweringOptions } from './list-progress-actions.ts';
import { useWrapUp } from './useWrapUp.ts';

const QUESTION = 'Would you like to carry any of these on? Leaving them is fine.';

export function WrapUp(options: AnsweringOptions) {
  const { isChosen, makeChoose, finish } = useWrapUp(options);
  const { check } = options;
  return (
    <Part isFramed name="How did the week go?">
      <p>{describeOutcome(check)}</p>
      {check.leftovers.length > 0 && (
        <div role="group" aria-label={QUESTION}>
          <p>{QUESTION}</p>
          {check.leftovers.map(({ id, title }) => (
            <CheckField key={id} label={title} isChecked={isChosen(id)} onChange={makeChoose(id)} />
          ))}
        </div>
      )}
      <ButtonRow name="Finish the week" actions={[{ label: 'That’s the week', onPress: finish }]} />
    </Part>
  );
}
