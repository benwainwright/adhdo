import type { Meta, StoryObj } from '@storybook/react-vite';
import { Commitments } from '#src/components/domain/calendar/Commitments.tsx';
import { DINNER, TRAINING } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';

const meta = {
  component: Commitments,
  args: { commitments: [DINNER, TRAINING], clock: CLOCK, showsDay: true },
} satisfies Meta<typeof Commitments>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const JustToday: Story = { args: { commitments: [DINNER], showsDay: false } };
export const Many: Story = {
  args: { commitments: [DINNER, DINNER, TRAINING, { ...TRAINING, title: '' }] },
};
