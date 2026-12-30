import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FinishedTasks } from '#src/components/features/tasks/FinishedTasks.tsx';
import { CLOCK, GARDEN, PASSPORT, PLUMBER } from '#stories/sample-data.ts';

const finishedAt = '2027-01-03T12:00:00.000Z';

const meta = {
  component: FinishedTasks,
  args: {
    state: {
      kind: 'ready',
      data: [
        { ...PASSPORT, status: 'completed', finishedAt },
        { ...GARDEN, status: 'archived', finishedAt },
        { ...PLUMBER, status: 'completed' },
      ],
    },
    notice: { text: '' },
    clock: CLOCK,
    reopen: fn(),
    retry: fn(),
  },
} satisfies Meta<typeof FinishedTasks>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
