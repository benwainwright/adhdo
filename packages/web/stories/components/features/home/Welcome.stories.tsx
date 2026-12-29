import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Welcome } from '#src/components/features/home/Welcome.tsx';

const meta = { component: Welcome } satisfies Meta<typeof Welcome>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: { state: { kind: 'ready', greeting: { message: 'Hello from Storybook' } }, retry: fn() },
};
export const Loading: Story = { args: { state: { kind: 'loading' }, retry: fn() } };
export const Failed: Story = { args: { state: { kind: 'failed' }, retry: fn() } };
