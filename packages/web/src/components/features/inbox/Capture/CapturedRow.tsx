import type { Capture } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import styles from './Capture.module.css';

export interface CapturedItem extends Capture {
  readonly status: 'saving' | 'saved' | 'failed';
}

interface CapturedRowProperties {
  readonly item: CapturedItem;
  readonly saveAgain: (item: CapturedItem) => void;
}

export function CapturedRow({ item, saveAgain }: CapturedRowProperties) {
  return (
    <li className={styles['item']}>
      <span className={styles['text']}>{item.text}</span>
      {item.status === 'saving' && <span>Saving…</span>}
      {item.status === 'failed' && (
        <Button
          label="Save again"
          description={`Save again: ${item.text}`}
          onPress={() => {
            saveAgain(item);
          }}
        />
      )}
    </li>
  );
}
