import type { Meta, StoryObj } from '@storybook/react-vite';
import { WeekCalendar } from '#src/components/features/week/WeekCalendar.tsx';
import { DINNER, TRAINING } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';

const meta = {
  component: WeekCalendar,
  args: { freeDays: 5, commitments: [DINNER, TRAINING], clock: CLOCK },
} satisfies Meta<typeof WeekCalendar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const OneFreeDay: Story = { args: { freeDays: 1 } };
export const Full: Story = { args: { freeDays: 0 } };
export const NothingBooked: Story = { args: { freeDays: 7, commitments: [] } };
