import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';

const REST = { name: 'A day for rest', text: 'You’ve kept today for rest. Nothing needs doing.' };
const BUSY = {
  name: 'A full day',
  text: 'Your calendar looks full, so there’s nothing to add to it.',
};

interface QuietDayProperties {
  readonly kind: 'rest' | 'busy';
  readonly showAnyway: () => void;
}

export function QuietDay({ kind, showAnyway }: QuietDayProperties) {
  const { name, text } = kind === 'rest' ? REST : BUSY;
  const actions = [{ label: 'I’d like to do something', onPress: showAnyway }];
  return (
    <Part isFramed name={name}>
      <p>{text}</p>
      <ButtonRow name="Or" actions={actions} />
    </Part>
  );
}
