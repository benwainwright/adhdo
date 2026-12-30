import type { ReactNode } from 'react';
import { Button } from '#src/components/core/Button.tsx';
import styles from './FormFrame.module.css';

interface FormFrameProperties {
  readonly name: string;
  readonly saveLabel: string;
  readonly problem: string;
  readonly isSaving: boolean;
  readonly submit: () => Promise<void>;
  readonly close: (() => void) | undefined;
  readonly children: ReactNode;
}

export function FormFrame({ name, children, submit, close, ...status }: FormFrameProperties) {
  return (
    <form
      noValidate
      aria-label={name}
      className={styles['form']}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {children}
      <div className={styles['buttons']}>
        <Button isMain submits label={status.saveLabel} isBusy={status.isSaving} />
        {close && <Button look="bare" label="Cancel" onPress={close} />}
      </div>
      <p role="alert" className={styles['problem']}>
        {status.problem}
      </p>
    </form>
  );
}
