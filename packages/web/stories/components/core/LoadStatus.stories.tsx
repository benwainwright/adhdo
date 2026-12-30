import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { LoadStatus } from '#src/components/core/LoadStatus.tsx';

const meta = {
  component: LoadStatus,
  args: { what: 'your tasks', retry: fn() },
} satisfies Meta<typeof LoadStatus>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = { args: { kind: 'loading' } };
export const Failed: Story = { args: { kind: 'failed' } };
