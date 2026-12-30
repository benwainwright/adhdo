import { Button } from '#src/components/core/Button.tsx';
import styles from './Notice.module.css';

export interface NoticeProperties {
  readonly text: string;
  readonly undo?: (() => void) | undefined;
}

export function Notice({ text, undo }: NoticeProperties) {
  return (
    <div className={styles['notice']}>
      <span role="status">{text}</span>
      {undo && <Button label="Undo" onPress={undo} />}
    </div>
  );
}
