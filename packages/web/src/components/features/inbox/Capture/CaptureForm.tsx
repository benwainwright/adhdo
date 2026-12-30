import { LONGEST_CAPTURE } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import styles from './Capture.module.css';
import type { CaptureStart } from './capture-start.ts';
import { useCaptureForm } from './useCaptureForm.ts';

interface CaptureFormProperties {
  readonly add: (text: string) => void;
  readonly start: CaptureStart | undefined;
}

export function CaptureForm({ add, start }: CaptureFormProperties) {
  const form = useCaptureForm(add, start?.text);
  return (
    <form
      className={styles['form']}
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <TextField
        required
        autoFocus={start?.isAsked ?? false}
        name="capture"
        label="What’s on your mind?"
        maxLength={LONGEST_CAPTURE}
        value={form.text}
        onChange={form.setText}
      />
      <Button isMain submits label="Add" isBusy={false} />
    </form>
  );
}
