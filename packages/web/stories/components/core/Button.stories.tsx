import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '#src/components/core/Button.tsx';

const meta = { component: Button } satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: 'Try again', onPress: fn() } };
export const Submit: Story = { args: { label: 'Sign in', submits: true, isBusy: false } };
export const Busy: Story = { args: { label: 'Sign in', submits: true, isBusy: true } };
