import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ResponsibilityList } from '#src/components/features/responsibilities/ResponsibilityList/ResponsibilityList.tsx';
import { CLEANING, CLOCK, PLANTS } from '#stories/sample-data.ts';

const save = () => Promise.resolve('saved' as const);

const meta = {
  component: ResponsibilityList,
  args: {
    state: { kind: 'ready', data: [CLEANING, PLANTS] },
    notice: { text: '' },
    clock: CLOCK,
    actions: { update: fn(save), complete: fn(save), save: fn(save) },
    add: fn(save),
    retry: fn(),
  },
} satisfies Meta<typeof ResponsibilityList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const PutAway: Story = {
  args: {
    state: {
      kind: 'ready',
      data: [
        { ...CLEANING, status: 'paused' },
        { ...PLANTS, status: 'archived' },
      ],
    },
  },
};
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
