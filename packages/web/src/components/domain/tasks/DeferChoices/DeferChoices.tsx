import { Button } from '#src/components/core/Button.tsx';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import styles from './DeferChoices.module.css';
import { useDeferChoices } from './useDeferChoices.ts';

interface DeferChoicesProperties {
  readonly title: string;
  readonly today: string;
  readonly defer: (until: string) => void;
  readonly close: () => void;
}

export function DeferChoices({ title, today, defer, close }: DeferChoicesProperties) {
  const { date, setDate, choices, submit } = useDeferChoices(today, defer);
  const actions = choices.map(({ label, until }) => ({
    label,
    onPress: () => {
      defer(until);
    },
  }));
  return (
    <div role="group" aria-label={`When to bring back ${title}`} className={styles['choices']}>
      <ButtonRow look="quiet" name="Bring it back" actions={actions} />
      <div className={styles['day']}>
        <TextField label="Another day" type="date" value={date} onChange={setDate} />
        <Button look="quiet" label="Bring back that day" onPress={submit} />
      </div>
      <div>
        <Button look="bare" label="Cancel" onPress={close} />
      </div>
    </div>
  );
}
