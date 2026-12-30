import type { Meta, StoryObj } from '@storybook/react-vite';
import { AlarmClock, BatteryLow, Ellipsis } from 'lucide-react';
import { fn } from 'storybook/test';
import { Button } from '#src/components/core/Button.tsx';

const meta = { component: Button } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: 'Try again', onPress: fn() } };
export const Main: Story = { args: { label: 'New task', isMain: true, onPress: fn() } };
export const Quiet: Story = { args: { label: 'Not now', look: 'quiet', onPress: fn() } };
export const Tile: Story = {
  args: { label: 'Low', look: 'tile', icon: BatteryLow, onPress: fn() },
};
export const IconOnly: Story = {
  args: { label: 'More', look: 'bare', icon: Ellipsis, hidesLabel: 'always', onPress: fn() },
};
export const IconOnPhones: Story = {
  args: { label: 'Not now', look: 'bare', icon: AlarmClock, hidesLabel: 'onPhones', onPress: fn() },
};
export const Submit: Story = { args: { label: 'Sign in', submits: true, isBusy: false } };
export const Busy: Story = { args: { label: 'Sign in', submits: true, isBusy: true } };
