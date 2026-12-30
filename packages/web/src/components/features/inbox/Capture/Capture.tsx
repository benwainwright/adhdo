import { LONGEST_CAPTURE } from '@starter/core';
import { Dialog } from '#src/components/core/Dialog/Dialog.tsx';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';
import { Notice } from '#src/components/core/Notice/Notice.tsx';
import { TextField } from '#src/components/core/TextField.tsx';
import type { CaptureStart } from './capture-start.ts';
import styles from './Capture.module.css';
import { CaptureButton } from './CaptureButton.tsx';
import { CapturedRow, type CapturedItem } from './CapturedRow.tsx';
import { useCaptureForm } from './useCaptureForm.ts';

const NAME = 'Add a thought';
const FORM = { name: NAME, saveLabel: 'Add to inbox', problem: '', isSaving: false };
const FIELD = { name: 'capture', label: 'What’s on your mind?', maxLength: LONGEST_CAPTURE };

export interface CaptureProperties {
  readonly captured: readonly CapturedItem[];
  readonly notice: string;
  readonly start?: CaptureStart;
  readonly add: (text: string) => void;
  readonly saveAgain: (item: CapturedItem) => void;
}

export function Capture({ captured, notice, start, add, saveAgain }: CaptureProperties) {
  const { text, setText, isOpen, open, close, submit } = useCaptureForm(add, start);
  const failed = captured.filter(({ status }) => status === 'failed');
  const retry = (item: CapturedItem) => {
    close();
    saveAgain(item);
  };
  return (
    <>
      <CaptureButton label={NAME} failedCount={failed.length} onPress={open} />
      <Dialog name={NAME} isOpen={isOpen} close={close}>
        <FormFrame {...FORM} submit={submit} close={close}>
          <TextField {...FIELD} required value={text} onChange={setText} />
        </FormFrame>
        <ul className={styles['items']} aria-label="Not saved yet">
          {failed.map((item) => (
            <CapturedRow key={item.id} item={item} saveAgain={retry} />
          ))}
        </ul>
      </Dialog>
      <Notice text={notice} />
    </>
  );
}
