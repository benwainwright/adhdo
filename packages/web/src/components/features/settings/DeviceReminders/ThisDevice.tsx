import type { PushDevice } from '@starter/core';
import { ButtonRow, type Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';

export type DeviceState =
  | { readonly kind: 'off'; readonly publicKey: string }
  | { readonly kind: 'on'; readonly device: PushDevice }
  | { readonly kind: 'unavailable' | 'blocked' | 'install' | 'unsupported' };

export interface ThisDeviceProperties {
  readonly here: DeviceState;
  readonly turnOn: (publicKey: string) => void;
  readonly turnOff: (device: PushDevice) => void;
  readonly sendTest: () => void;
}

const EXPLANATIONS = {
  off: 'Off for this device. If you turn them on, you’ll get a few gentle nudges a week.',
  on: 'On for this device.',
  unavailable: 'Reminders haven’t been set up on the server yet.',
  blocked:
    'This browser is blocking notifications from ADHDo. Allow them in its settings for this site, then come back.',
  install:
    'On an iPhone or iPad, first use Share, then Add to Home Screen. Open ADHDo from there and turn reminders on.',
  unsupported: 'This browser can’t show notifications. Another one might.',
};

function listActions({ here, turnOn, turnOff, sendTest }: ThisDeviceProperties): readonly Action[] {
  if (here.kind === 'off') {
    const start = () => {
      turnOn(here.publicKey);
    };
    return [{ label: 'Turn on reminders', isMain: true, onPress: start }];
  }
  if (here.kind === 'on') {
    const stop = () => {
      turnOff(here.device);
    };
    return [
      { label: 'Send a test', onPress: sendTest },
      { label: 'Turn off reminders', onPress: stop },
    ];
  }
  return [];
}

export function ThisDevice(properties: ThisDeviceProperties) {
  const actions = listActions(properties);
  return (
    <>
      <p>{EXPLANATIONS[properties.here.kind]}</p>
      {actions.length > 0 && (
        <ButtonRow look="quiet" name="Reminders on this device" actions={actions} />
      )}
    </>
  );
}
