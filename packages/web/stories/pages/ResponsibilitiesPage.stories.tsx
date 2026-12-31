import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ResponsibilitiesPage } from '#src/pages/ResponsibilitiesPage.tsx';
import { CLEANING, CLOCK, PLANTS } from '#stories/sample-data.ts';

const save = () => Promise.resolve('saved' as const);

const meta = {
  component: ResponsibilitiesPage,
  args: {
    state: { kind: 'ready', data: [CLEANING, PLANTS] },
    notice: { text: '' },
    clock: CLOCK,
    actions: { update: fn(save), complete: fn(save), save: fn(save) },
    add: fn(save),
    retry: fn(),
  },
} satisfies Meta<typeof ResponsibilitiesPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
