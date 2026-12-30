import type { PushDevice } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import styles from './DeviceReminders.module.css';

interface OtherDevicesProperties {
  readonly devices: readonly PushDevice[];
  readonly remove: (device: PushDevice) => void;
}

export function OtherDevices({ devices, remove }: OtherDevicesProperties) {
  return (
    <ul aria-label="Other devices with reminders on" className={styles['others']}>
      {devices.map((device) => (
        <li key={device.id} className={styles['other']}>
          <span>{`Also on: ${device.name}`}</span>
          <Button
            look="bare"
            label="Remove"
            description={`Remove reminders from ${device.name}`}
            onPress={() => {
              remove(device);
            }}
          />
        </li>
      ))}
    </ul>
  );
}
