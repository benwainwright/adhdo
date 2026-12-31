import type { Meta, StoryObj } from '@storybook/react-vite';
import { WeekRoom } from '#src/components/features/week/WeekRoom/WeekRoom.tsx';
import { DINNER, TRAINING } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';
import { NO_ROOM_KNOWN, OPEN_WEEK } from '#stories/sample-room.ts';

const meta = {
  component: WeekRoom,
  args: { room: OPEN_WEEK, commitments: [DINNER, TRAINING], clock: CLOCK },
} satisfies Meta<typeof WeekRoom>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const LongAndTiringDays: Story = {
  args: {
    room: { ...OPEN_WEEK, things: 3, longDays: ['2027-01-05'], tiringDays: ['2027-01-07'] },
  },
};
export const Full: Story = { args: { room: { ...OPEN_WEEK, things: 0, openDays: [] } } };
export const CalendarUnknown: Story = {
  args: { room: { ...OPEN_WEEK, knowledge: 'stale' }, commitments: [] },
};
export const TiringWithoutACalendar: Story = {
  args: { room: { ...NO_ROOM_KNOWN, tiringDays: ['2027-01-07'] }, commitments: [] },
};
