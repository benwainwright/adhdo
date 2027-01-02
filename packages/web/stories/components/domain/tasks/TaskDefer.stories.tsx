import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TaskDefer } from '#src/components/domain/tasks/TaskDefer/TaskDefer.tsx';
import { LOFT, PASSPORT } from '#stories/sample-data.ts';

const meta = {
  component: TaskDefer,
  args: { task: PASSPORT, today: '2027-01-04', delay: fn(), close: fn() },
} satisfies Meta<typeof TaskDefer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FirstTime: Story = {};
export const PutOffBefore: Story = { args: { task: LOFT } };
