import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { CLOCK } from '#stories/sample-data.ts';
import { PLAN, WEEK } from '#stories/sample-week.ts';

const meta = {
  component: WeekPlan,
  args: { data: WEEK, clock: CLOCK, savePlan: fn(() => Promise.resolve('saved' as const)) },
} satisfies Meta<typeof WeekPlan>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Planning: Story = {};
export const KeptSmall: Story = { args: { freeDays: 1 } };
export const Approved: Story = { args: { data: { ...WEEK, plan: PLAN } } };
export const EmptyOnPurpose: Story = {
  args: { data: { ...WEEK, plan: { ...PLAN, mode: 'recovery', objectives: [] } } },
};
