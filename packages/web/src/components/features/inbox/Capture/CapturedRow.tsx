import type { Capture } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import type { Outcome } from '#src/data/useCommands.ts';
import styles from './Capture.module.css';

export interface CapturedItem extends Capture {
  readonly status: 'saving' | Outcome;
}

interface CapturedRowProperties {
  readonly item: CapturedItem;
  readonly saveAgain: (item: CapturedItem) => void;
}

export function CapturedRow({ item, saveAgain }: CapturedRowProperties) {
  return (
    <li className={styles['item']}>
      <span className={styles['text']}>{item.text}</span>
      <Button
        look="quiet"
        label="Save again"
        description={`Save again: ${item.text}`}
        onPress={() => {
          saveAgain(item);
        }}
      />
    </li>
  );
}
