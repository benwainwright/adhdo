import { BatteryFull, BatteryLow, BatteryMedium, Moon } from 'lucide-react';
import { Button } from '#src/components/core/Button.tsx';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { describeAnswer } from './describe-answer.ts';
import styles from './Today.module.css';
import { useCheckInForm, type CheckInFormOptions } from './useCheckInForm.ts';

const TIME_OPTIONS = [
  { value: '', label: 'However long it takes' },
  { value: '15', label: 'About 15 minutes' },
  { value: '30', label: 'About half an hour' },
  { value: '60', label: 'About an hour' },
  { value: '120', label: 'A couple of hours' },
];

const NAME = 'Your energy';

export function CheckIn(options: CheckInFormOptions) {
  const { current, minutes, setMinutes, startAgain, choose } = useCheckInForm(options);
  if (current) {
    const change = { label: 'Change', description: 'Change: your energy', onPress: startAgain };
    return (
      <Part isFramed name={NAME} heading="">
        <div className={styles['answer']}>
          <p>{describeAnswer(current)}</p>
          <Button {...change} look="quiet" />
        </div>
      </Part>
    );
  }
  const energies = [
    { label: 'Low', icon: BatteryLow, onPress: choose('low') },
    { label: 'Medium', icon: BatteryMedium, onPress: choose('medium') },
    { label: 'High', icon: BatteryFull, onPress: choose('high') },
    { label: 'Not today', icon: Moon, onPress: choose('rest') },
  ];
  const time = { value: minutes, onChange: setMinutes, options: TIME_OPTIONS };
  return (
    <Part isFramed name={NAME} heading="How’s your energy?">
      <SelectField {...time} label="Time you’d like to spend" />
      <ButtonRow look="tile" name="Your energy right now" actions={energies} />
    </Part>
  );
}
