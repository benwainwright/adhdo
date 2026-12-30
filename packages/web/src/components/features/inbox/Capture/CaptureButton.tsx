import { Plus } from 'lucide-react';
import { Button } from '#src/components/core/Button.tsx';
import styles from './Capture.module.css';

interface CaptureButtonProperties {
  readonly label: string;
  readonly failedCount: number;
  readonly onPress: () => void;
}

export function CaptureButton({ label, failedCount, onPress }: CaptureButtonProperties) {
  const count = String(failedCount);
  const description = failedCount === 0 ? label : `${label}, ${count} not saved`;
  const button = { label, description, icon: Plus, onPress };
  return (
    <div className={styles['corner']}>
      <Button {...button} look="floating" hidesLabel="onPhones" />
      {failedCount > 0 && (
        <span aria-hidden className={styles['count']}>
          {count}
        </span>
      )}
    </div>
  );
}
