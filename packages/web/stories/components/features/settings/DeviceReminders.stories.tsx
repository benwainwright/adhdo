import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DeviceReminders } from '#src/components/features/settings/DeviceReminders/DeviceReminders.tsx';

const MAC = { id: '1', name: 'Mac', endpoint: 'https://fcm.googleapis.com/mac' };
const PHONE = { id: '2', name: 'iPhone', endpoint: 'https://web.push.apple.com/phone' };

const meta = {
  component: DeviceReminders,
  args: {
    state: { kind: 'ready', data: { here: { kind: 'off', publicKey: 'public' }, others: [] } },
    notice: { text: '' },
    turnOn: fn(),
    turnOff: fn(),
    sendTest: fn(),
    remove: fn(),
    retry: fn(),
  },
} satisfies Meta<typeof DeviceReminders>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = {
  args: {
    state: { kind: 'ready', data: { here: { kind: 'on', device: MAC }, others: [PHONE] } },
    notice: { text: 'Reminders are on for this device.' },
  },
};
export const Blocked: Story = {
  args: { state: { kind: 'ready', data: { here: { kind: 'blocked' }, others: [] } } },
};
export const NeedsInstalling: Story = {
  args: { state: { kind: 'ready', data: { here: { kind: 'install' }, others: [] } } },
};
export const Unsupported: Story = {
  args: { state: { kind: 'ready', data: { here: { kind: 'unsupported' }, others: [] } } },
};
export const Unavailable: Story = {
  args: { state: { kind: 'ready', data: { here: { kind: 'unavailable' }, others: [] } } },
};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
