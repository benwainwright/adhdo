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

export const Ready: StoryObj<typeof meta> = {};
