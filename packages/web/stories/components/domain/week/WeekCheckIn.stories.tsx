import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { WeekCheckIn } from '#src/components/domain/week/WeekCheckIn/WeekCheckIn.tsx';
import { FRIDAY, PLAN, WEDNESDAY, WEEK } from '#stories/sample-week.ts';

const meta = {
  component: WeekCheckIn,
  args: {
    record: { ...WEEK, plan: PLAN },
    clock: WEDNESDAY,
    update: fn(() => Promise.resolve('saved' as const)),
  },
} satisfies Meta<typeof WeekCheckIn>;
export default meta;
type Story = StoryObj<typeof meta>;

export const HalfwayThrough: Story = {};
export const NothingMovedYet: Story = {
  args: { record: { ...WEEK, finished: [], plan: PLAN } },
};
export const WrappingUp: Story = { args: { clock: FRIDAY } };
export const QuietWeek: Story = {
  args: { clock: FRIDAY, record: { ...WEEK, finished: [], plan: PLAN } },
};
