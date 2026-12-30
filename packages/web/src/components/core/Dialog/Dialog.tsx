import type { ReactNode } from 'react';
import styles from './Dialog.module.css';
import { useDialog } from './useDialog.ts';

interface DialogProperties {
  readonly name: string;
  readonly isOpen: boolean;
  readonly close: () => void;
  readonly children: ReactNode;
}

export function Dialog({ name, isOpen, close, children }: DialogProperties) {
  const dialog = useDialog(isOpen);
  return (
    <dialog
      ref={dialog}
      aria-label={name}
      closedby="any"
      className={styles['dialog']}
      onClose={close}
    >
      <div className={styles['content']}>{children}</div>
    </dialog>
  );
}
