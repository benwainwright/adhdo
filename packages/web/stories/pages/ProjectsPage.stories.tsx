import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ProjectsPage } from '#src/pages/ProjectsPage.tsx';
import { CLOCK, MEASURE, SHELVES, SPANISH } from '#stories/sample-data.ts';

const save = () => Promise.resolve('saved' as const);

const meta = {
  component: ProjectsPage,
  args: {
    state: { kind: 'ready', data: { projects: [SHELVES, SPANISH], tasks: [MEASURE] } },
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
} satisfies Meta<typeof ProjectsPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Empty: Story = {
  args: { state: { kind: 'ready', data: { projects: [], tasks: [] } } },
};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
