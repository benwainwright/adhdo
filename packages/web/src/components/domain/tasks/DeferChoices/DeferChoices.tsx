import { Button } from '#src/components/core/Button.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import styles from './DeferChoices.module.css';
import { useDeferChoices } from './useDeferChoices.ts';

interface DeferChoicesProperties {
  readonly title: string;
  readonly today: string;
  readonly defer: (until: string) => void;
}

export function DeferChoices({ title, today, defer }: DeferChoicesProperties) {
  const { date, setDate, choices, submit } = useDeferChoices(today, defer);
  return (
    <div role="group" aria-label={`When to bring back ${title}`} className={styles['choices']}>
      {choices.map(({ label, until }) => (
        <Button
          key={label}
          label={label}
          onPress={() => {
            defer(until);
          }}
        />
      ))}
      <TextField label="Another day" type="date" value={date} onChange={setDate} />
      <Button label="Bring back that day" onPress={submit} />
    </div>
  );
}
