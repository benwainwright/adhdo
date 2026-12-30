import type { Meta, StoryObj } from '@storybook/react-vite';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import { CLOCK, LOFT, NOVEL, PASSPORT, PLUMBER, SPANISH } from '#stories/sample-data.ts';
import { TODAY } from '#stories/sample-today.ts';

const NOTHING = { tasks: [], projects: [], responsibilities: [] };

const meta = {
  component: SecondLook,
  args: {
    data: { ...NOTHING, tasks: [LOFT] },
    clock: CLOCK,
    most: 2,
    actions: TODAY.actions,
  },
} satisfies Meta<typeof SecondLook>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PutOff: Story = {};
export const HereAWhile: Story = {
  args: {
    data: { ...NOTHING, tasks: [{ ...PASSPORT, consideredAt: '2026-10-01T12:00:00.000Z' }] },
  },
};
export const SetAside: Story = {
  args: {
    includesAside: true,
    data: {
      ...NOTHING,
      tasks: [{ ...PLUMBER, consideredAt: '2026-12-01T12:00:00.000Z' }],
      projects: [{ ...SPANISH, movedAt: '2026-11-01T12:00:00.000Z' }],
    },
  },
};
export const QuietProject: Story = { args: { data: { ...NOTHING, projects: [NOVEL] } } };
