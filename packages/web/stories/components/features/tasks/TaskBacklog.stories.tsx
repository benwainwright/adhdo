import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TaskBacklog } from '#src/components/features/tasks/TaskBacklog/TaskBacklog.tsx';
import { CLOCK, GARDEN, PASSPORT, PLUMBER, TAX } from '#stories/sample-data.ts';

const save = () => Promise.resolve('saved' as const);

const meta = {
  component: TaskBacklog,
  args: {
    state: { kind: 'ready', data: [PASSPORT, TAX, PLUMBER, GARDEN] },
    notice: { text: '' },
    clock: CLOCK,
    actions: { update: fn(save), save: fn(save), split: fn(save), start: fn(save) },
    add: fn(save),
    retry: fn(),
  },
} satisfies Meta<typeof TaskBacklog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const AfterAnother: Story = {
  args: { state: { kind: 'ready', data: [PASSPORT, { ...TAX, dependsOn: [PASSPORT.id] }] } },
};
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
