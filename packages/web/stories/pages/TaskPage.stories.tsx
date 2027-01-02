import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TaskPage } from '#src/pages/TaskPage.tsx';
import { TAX } from '#stories/sample-data.ts';

const meta = {
  component: TaskPage,
  args: {
    heading: 'Edit task',
    saveLabel: 'Save',
    state: { kind: 'ready', data: TAX },
    save: fn(() => Promise.resolve()),
    close: fn(),
    retry: fn(),
  },
} satisfies Meta<typeof TaskPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Editing: Story = {};
export const New: Story = {
  args: { heading: 'New task', saveLabel: 'Save task', state: { kind: 'ready', data: {} } },
};
export const ChosenDays: Story = {
  args: { state: { kind: 'ready', data: { ...TAX, allowedDays: ['monday', 'thursday'] } } },
};
export const Missing: Story = { args: { state: { kind: 'ready', data: undefined } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
