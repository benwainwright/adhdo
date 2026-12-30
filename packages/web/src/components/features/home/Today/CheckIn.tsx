import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { describeAnswer } from './describe-today.ts';
import styles from './Today.module.css';
import { useCheckInForm, type CheckInFormOptions } from './useCheckInForm.ts';

const TIME_OPTIONS = [
  { value: '', label: 'However long it takes' },
  { value: '15', label: 'About 15 minutes' },
  { value: '30', label: 'About half an hour' },
  { value: '60', label: 'About an hour' },
  { value: '120', label: 'A couple of hours' },
];

type CheckInQuestionProperties = Readonly<ReturnType<typeof useCheckInForm>>;

function CheckInQuestion({ minutes, setMinutes, choose }: CheckInQuestionProperties) {
  const energies = [
    { label: 'Low', onPress: choose('low') },
    { label: 'Medium', onPress: choose('medium') },
    { label: 'High', onPress: choose('high') },
    { label: 'Not today', onPress: choose('rest') },
  ];
  return (
    <>
      <h2>How’s your energy?</h2>
      <SelectField
        label="Time you’d like to spend"
        options={TIME_OPTIONS}
        value={minutes}
        onChange={setMinutes}
      />
      <ButtonRow name="Your energy right now" actions={energies} />
    </>
  );
}

export function CheckIn(options: CheckInFormOptions) {
  const form = useCheckInForm(options);
  const change = { label: 'Change', onPress: form.change };
  return (
    <section aria-label="Your energy" className={styles['part']}>
      {form.current ? (
        <>
          <p>{describeAnswer(form.current)}</p>
          <ButtonRow name="Your answer" subject="your energy" actions={[change]} />
        </>
      ) : (
        <CheckInQuestion {...form} />
      )}
    </section>
  );
}
