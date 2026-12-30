import { Notice } from '#src/components/core/Notice/Notice.tsx';
import styles from './Capture.module.css';
import { CapturedRow, type CapturedItem } from './CapturedRow.tsx';
import { CaptureForm } from './CaptureForm.tsx';

export interface CaptureProperties {
  readonly captured: readonly CapturedItem[];
  readonly notice: string;
  readonly add: (text: string) => void;
  readonly saveAgain: (item: CapturedItem) => void;
}

export function Capture({ captured, notice, add, saveAgain }: CaptureProperties) {
  return (
    <div>
      <CaptureForm add={add} />
      <Notice text={notice} />
      <ul className={styles['items']} aria-label="Just added">
        {captured.map((item) => (
          <CapturedRow key={item.id} item={item} saveAgain={saveAgain} />
        ))}
      </ul>
    </div>
  );
}
