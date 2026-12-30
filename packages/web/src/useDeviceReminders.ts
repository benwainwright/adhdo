import { pushStatus, type PushStatus } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from './client.ts';
import type { Loadable } from './components/core/LoadStatus.tsx';
import type { DeviceRemindersData } from './components/features/settings/DeviceReminders/DeviceReminders.tsx';
import { createDeviceActions } from './device-actions.ts';
import { readThisDevice, type ThisDevice } from './lib/push.ts';
import { toLoadable, toLoadablePair } from './toLoadable.ts';
import { useCommands } from './useCommands.ts';

async function loadStatus() {
  const response = await client.api.push.$get();
  return pushStatus.parse(await response.json());
}

function describeReminders(
  { publicKey, devices }: PushStatus,
  { support, endpoint }: ThisDevice,
): DeviceRemindersData {
  const device = devices.find((each) => each.endpoint === endpoint);
  const others = devices.filter((each) => each !== device);
  if (publicKey === null) {
    return { others, here: { kind: 'unavailable' } };
  }
  if (support !== 'ready') {
    return { others, here: { kind: support } };
  }
  return { others, here: device ? { kind: 'on', device } : { kind: 'off', publicKey } };
}

export function useDeviceReminders() {
  const status = useQuery({ queryKey: ['push'], queryFn: loadStatus });
  const device = useQuery({ queryKey: ['this-device'], queryFn: readThisDevice });
  const { notice, run } = useCommands();
  const loaded = toLoadablePair(toLoadable(status), toLoadable(device));
  const state: Loadable<DeviceRemindersData> =
    loaded.kind === 'ready'
      ? { kind: 'ready', data: describeReminders(loaded.data.first, loaded.data.second) }
      : loaded;
  return {
    state,
    notice,
    retry: () => {
      void status.refetch();
      void device.refetch();
    },
    ...createDeviceActions(run),
  };
}
