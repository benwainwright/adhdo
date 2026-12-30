import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TasksPage } from '#src/pages/TasksPage.tsx';
import { CLOCK, PASSPORT, TAX } from '#stories/sample-data.ts';

const save = () => Promise.resolve('saved' as const);

const meta = {
  component: TasksPage,
  args: {
    state: { kind: 'ready', data: [PASSPORT, TAX] },
    notice: { text: '' },
    clock: CLOCK,
    actions: { update: fn(save), save: fn(save), split: fn(save), start: fn(save) },
    add: fn(save),
    retry: fn(),
  },
} satisfies Meta<typeof TasksPage>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
