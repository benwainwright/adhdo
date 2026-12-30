import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TaskCard } from '#src/components/domain/tasks/TaskCard/TaskCard.tsx';
import { CLOCK, GARDEN, PASSPORT, PLUMBER, TAX } from '#stories/sample-data.ts';

const meta = {
  component: TaskCard,
  args: {
    task: PASSPORT,
    clock: CLOCK,
    actions: {
      update: fn(() => Promise.resolve('saved' as const)),
      save: fn(() => Promise.resolve('saved' as const)),
      split: fn(() => Promise.resolve('saved' as const)),
      start: fn(() => Promise.resolve('saved' as const)),
    },
  },
} satisfies Meta<typeof TaskCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Flexible: Story = {};
export const Deadline: Story = { args: { task: TAX } };
export const MissedDeadline: Story = { args: { task: { ...TAX, dueDate: '2027-01-02' } } };
export const Waiting: Story = { args: { task: PLUMBER } };
export const Resting: Story = { args: { task: GARDEN } };
