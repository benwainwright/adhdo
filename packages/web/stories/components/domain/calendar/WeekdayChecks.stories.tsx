import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { WeekdayChecks } from '#src/components/domain/calendar/WeekdayChecks.tsx';

const meta = {
  component: WeekdayChecks,
  args: { days: ['monday', 'thursday'], onChange: fn() },
} satisfies Meta<typeof WeekdayChecks>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Some: Story = {};
export const None: Story = { args: { days: [] } };
