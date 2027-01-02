import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TaskForm } from '#src/components/domain/tasks/TaskForm/TaskForm.tsx';
import { TAX } from '#stories/sample-data.ts';

const meta = {
  component: TaskForm,
  args: {
    name: 'New task',
    saveLabel: 'Save task',
    start: {},
    save: fn(() => Promise.resolve()),
    close: fn(),
  },
} satisfies Meta<typeof TaskForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Editing: Story = { args: { name: 'Edit File tax return', start: TAX } };
export const ChosenDays: Story = {
  args: { name: 'Edit File tax return', start: { ...TAX, allowedDays: ['monday', 'thursday'] } },
};
