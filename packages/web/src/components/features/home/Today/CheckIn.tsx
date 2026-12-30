import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { describeAnswer } from './describe-answer.ts';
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
    const actions = [{ label: 'Change', onPress: startAgain }];
    return (
      <Part name={NAME} heading="">
        <p>{describeAnswer(current)}</p>
        <ButtonRow name="Your answer" subject="your energy" actions={actions} />
      </Part>
    );
  }
  const energies = [
    { label: 'Low', onPress: choose('low') },
    { label: 'Medium', onPress: choose('medium') },
    { label: 'High', onPress: choose('high') },
    { label: 'Not today', onPress: choose('rest') },
  ];
  const time = { value: minutes, onChange: setMinutes, options: TIME_OPTIONS };
  return (
    <Part name={NAME} heading="How’s your energy?">
      <SelectField {...time} label="Time you’d like to spend" />
      <ButtonRow name="Your energy right now" actions={energies} />
    </Part>
  );
}
