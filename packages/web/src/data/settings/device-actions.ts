import type { PushDevice } from '@starter/core';
import { client } from '#src/data/client.ts';
import type { Run } from '#src/data/useCommands.ts';
import { startPush, stopPush } from '#src/lib/push.ts';

async function saveThisDevice(publicKey: string) {
  const json = await startPush(publicKey);
  return client.api.push.devices.$post({ json });
}

const deleteDevice = ({ id }: PushDevice) =>
  client.api.push.devices[':id'].$delete({ param: { id } });

async function deleteThisDevice(device: PushDevice) {
  const response = await deleteDevice(device);
  await stopPush();
  return response;
}

export const createDeviceActions = (run: Run) => ({
  turnOn: (publicKey: string) => {
    void run({
      send: () => saveThisDevice(publicKey),
      done: 'Reminders are on for this device.',
      failed: 'Couldn’t turn reminders on. Check that this app is allowed to notify you.',
    });
  },
  turnOff: (device: PushDevice) => {
    void run({
      send: () => deleteThisDevice(device),
      done: 'Reminders are off for this device.',
    });
  },
  remove: (device: PushDevice) => {
    void run({ send: () => deleteDevice(device), done: `Reminders are off for ${device.name}.` });
  },
  sendTest: () => {
    void run({
      send: () => client.api.push.test.$post(),
      done: 'Sent. It should appear in a moment.',
      failed: 'Couldn’t send one. You can try again in a moment.',
    });
  },
});
