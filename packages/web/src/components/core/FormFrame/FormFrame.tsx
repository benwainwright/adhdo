import type { ReactNode } from 'react';
import { Button } from '#src/components/core/Button.tsx';
import styles from './FormFrame.module.css';
import { useFirstField } from './useFirstField.ts';

interface FormFrameProperties {
  readonly name: string;
  readonly saveLabel: string;
  readonly problem: string;
  readonly isSaving: boolean;
  readonly isWholePage?: boolean;
  readonly submit: () => Promise<void>;
  readonly close: (() => void) | undefined;
  readonly children: ReactNode;
}

export function FormFrame({ name, children, submit, close, ...status }: FormFrameProperties) {
  const { saveLabel, problem, isSaving, isWholePage = false } = status;
  const form = useFirstField(close !== undefined && !isWholePage);
  return (
    <form
      ref={form}
      noValidate
      aria-label={name}
      className={styles['form']}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {children}
      <div className={styles[isWholePage ? 'reachable' : 'end']}>
        <div className={styles['buttons']}>
          <Button isMain submits label={saveLabel} isBusy={isSaving} />
          {close && <Button look="bare" label="Cancel" onPress={close} />}
        </div>
        <p role="alert" className={styles['problem']}>
          {problem}
        </p>
      </div>
    </form>
  );
}
