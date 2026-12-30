import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Notes } from '#src/components/features/inbox/Notes.tsx';
import { BATHROOM } from '#stories/sample-data.ts';

const meta = {
  component: Notes,
  args: { state: { kind: 'ready', data: [BATHROOM] }, sort: fn(), retry: fn() },
} satisfies Meta<typeof Notes>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
