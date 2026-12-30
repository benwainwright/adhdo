import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ProjectsPage } from '#src/pages/ProjectsPage.tsx';
import { CLOCK, MEASURE, SHELVES, SPANISH } from '#stories/sample-data.ts';

const save = () => Promise.resolve('saved' as const);

const meta = {
  component: ProjectsPage,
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
} satisfies Meta<typeof ProjectsPage>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
