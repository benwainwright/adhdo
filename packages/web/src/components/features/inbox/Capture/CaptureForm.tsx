import { LONGEST_CAPTURE } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import styles from './Capture.module.css';
import { useCaptureForm } from './useCaptureForm.ts';

export function CaptureForm({ add }: { readonly add: (text: string) => void }) {
  const form = useCaptureForm(add);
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
