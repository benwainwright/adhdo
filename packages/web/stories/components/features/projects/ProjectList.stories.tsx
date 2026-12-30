import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ProjectList } from '#src/components/features/projects/ProjectList/ProjectList.tsx';
import { CLOCK, MEASURE, SHELVES, SPANISH } from '#stories/sample-data.ts';

const save = () => Promise.resolve('saved' as const);
const MANY = ['1', '2', '3', '4'].map((id) => ({ ...SHELVES, id, title: `Project ${id}` }));

const meta = {
  component: ProjectList,
  args: {
    state: { kind: 'ready', data: { first: [SHELVES, SPANISH], second: [MEASURE] } },
    mostActive: 3,
    notice: { text: '' },
    clock: CLOCK,
    actions: {
      update: fn(save),
      save: fn(save),
      steps: { add: fn(save), update: fn(save), save: fn(save), split: fn(save), start: fn(save) },
    },
    add: fn(save),
    retry: fn(),
  },
} satisfies Meta<typeof ProjectList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const MissingStep: Story = {
  args: { state: { kind: 'ready', data: { first: [SHELVES], second: [] } } },
};
export const ManyActive: Story = {
  args: { state: { kind: 'ready', data: { first: MANY, second: [] } } },
};
export const Finished: Story = {
  args: {
    state: { kind: 'ready', data: { first: [{ ...SHELVES, status: 'completed' }], second: [] } },
  },
};
export const Empty: Story = { args: { state: { kind: 'ready', data: { first: [], second: [] } } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
