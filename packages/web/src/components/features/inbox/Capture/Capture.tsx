import { Notice } from '#src/components/core/Notice/Notice.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import type { CaptureStart } from './capture-start.ts';
import styles from './Capture.module.css';
import { CapturedRow, type CapturedItem } from './CapturedRow.tsx';
import { CaptureForm } from './CaptureForm.tsx';

export interface CaptureProperties {
  readonly captured: readonly CapturedItem[];
  readonly notice: string;
  readonly start?: CaptureStart;
  readonly add: (text: string) => void;
  readonly saveAgain: (item: CapturedItem) => void;
}

export function Capture({ captured, notice, start, add, saveAgain }: CaptureProperties) {
  return (
    <Panel>
      <CaptureForm add={add} start={start} />
      <Notice text={notice} />
      <ul className={styles['items']} aria-label="Just added">
        {captured.map((item) => (
          <CapturedRow key={item.id} item={item} saveAgain={saveAgain} />
        ))}
      </ul>
    </Panel>
  );
}
