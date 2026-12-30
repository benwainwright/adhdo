import type { Meta, StoryObj } from '@storybook/react-vite';
import { WeekReview } from '#src/components/features/week/WeekReview.tsx';
import { CLOCK } from '#stories/sample-data.ts';
import { WEEK } from '#stories/sample-week.ts';

const meta = {
  component: WeekReview,
  args: { data: WEEK, clock: CLOCK },
} satisfies Meta<typeof WeekReview>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Quiet: Story = { args: { data: { ...WEEK, finished: [], responsibilities: [] } } };
