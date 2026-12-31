import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FinishedTasksPage } from '#src/pages/FinishedTasksPage.tsx';
import { CLOCK, PASSPORT } from '#stories/sample-data.ts';

const meta = {
  component: FinishedTasksPage,
  args: {
    state: { kind: 'ready', data: [{ ...PASSPORT, status: 'completed' }] },
    notice: { text: '' },
    clock: CLOCK,
    reopen: fn(),
    retry: fn(),
  },
} satisfies Meta<typeof FinishedTasksPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
