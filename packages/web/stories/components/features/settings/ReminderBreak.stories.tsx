import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ReminderBreak } from '#src/components/features/settings/ReminderBreak.tsx';
import { CLOCK } from '#stories/sample-data.ts';

const meta = {
  component: ReminderBreak,
  args: {
    pausedUntil: null,
    clock: CLOCK,
    notice: { text: '' },
    takeBreak: fn(),
    endBreak: fn(),
  },
} satisfies Meta<typeof ReminderBreak>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Usual: Story = {};
export const OnABreak: Story = { args: { pausedUntil: '2027-01-11' } };
