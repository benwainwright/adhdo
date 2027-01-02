import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DetailsFrame } from '#src/components/domain/navigation/DetailsFrame.tsx';

const SOURCE = { heading: 'Edit task', close: fn(), retry: fn() };

const meta = {
  component: DetailsFrame,
  args: {
    what: 'task',
    source: { ...SOURCE, state: { kind: 'ready', data: {} } },
    children: () => <p>Everything there is to change.</p>,
  },
} satisfies Meta<typeof DetailsFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Missing: Story = {
  args: { source: { ...SOURCE, state: { kind: 'ready', data: undefined } } },
};
export const Loading: Story = { args: { source: { ...SOURCE, state: { kind: 'loading' } } } };
export const Failed: Story = { args: { source: { ...SOURCE, state: { kind: 'failed' } } } };
