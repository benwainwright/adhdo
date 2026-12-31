import { Button, type ButtonAppearance } from '#src/components/core/Button.tsx';
import { Dialog } from '#src/components/core/Dialog/Dialog.tsx';
import styles from './ConfirmButton.module.css';
import { useConfirm } from './useConfirm.ts';

interface ConfirmButtonProperties extends Pick<ButtonAppearance, 'look'> {
  readonly label: string;
  readonly description: string;
  readonly consequence: string;
  readonly onConfirm: () => void;
}

export function ConfirmButton(properties: ConfirmButtonProperties) {
  const { label, description, consequence, onConfirm, ...appearance } = properties;
  const { isAsking, open, leave, finish } = useConfirm(onConfirm);
  const question = `${description}?`;
  return (
    <>
      <Button {...appearance} label={label} description={description} onPress={open} />
      <Dialog name={question} isOpen={isAsking} close={leave}>
        {isAsking && (
          <>
            <p className={styles['question']}>{question}</p>
            <p className={styles['consequence']}>{consequence}</p>
            <div className={styles['answers']}>
              <Button isDanger label={label} onPress={finish} />
              <Button look="bare" label="Cancel" onPress={leave} />
            </div>
          </>
        )}
      </Dialog>
    </>
  );
}
