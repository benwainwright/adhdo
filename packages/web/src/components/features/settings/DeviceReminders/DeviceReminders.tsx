import type { PushDevice } from '@starter/core';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import styles from './DeviceReminders.module.css';
import { OtherDevices } from './OtherDevices.tsx';
import { ThisDevice, type DeviceState, type ThisDeviceProperties } from './ThisDevice.tsx';

export interface DeviceRemindersData {
  readonly here: DeviceState;
  readonly others: readonly PushDevice[];
}

export interface DeviceRemindersProperties extends Omit<ThisDeviceProperties, 'here'> {
  readonly state: Loadable<DeviceRemindersData>;
  readonly notice: NoticeProperties;
  readonly remove: (device: PushDevice) => void;
  readonly retry: () => void;
}

export function DeviceReminders(properties: DeviceRemindersProperties) {
  const { state, notice, remove, retry, ...actions } = properties;
  const others = state.kind === 'ready' ? state.data.others : [];
  return (
    <Part name="Reminders">
      <div className={styles['here']}>
        {state.kind === 'ready' ? (
          <Panel>
            <ThisDevice {...actions} here={state.data.here} />
            {others.length > 0 && <OtherDevices devices={others} remove={remove} />}
          </Panel>
        ) : (
          <LoadStatus kind={state.kind} what="your reminders" retry={retry} />
        )}
      </div>
      <Notice {...notice} />
    </Part>
  );
}
