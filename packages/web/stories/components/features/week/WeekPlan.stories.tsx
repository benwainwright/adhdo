import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { WeekPlan } from '#src/components/features/week/WeekPlan/WeekPlan.tsx';
import { CLOCK, SHELVES } from '#stories/sample-data.ts';
import { TODAY } from '#stories/sample-today.ts';
import { PLAN, WEEK } from '#stories/sample-week.ts';

const meta = {
  component: WeekPlan,
  args: {
    data: WEEK,
    clock: CLOCK,
    savePlan: fn(() => Promise.resolve('saved' as const)),
    taskActions: TODAY.actions.tasks,
  },
} satisfies Meta<typeof WeekPlan>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Planning: Story = {};
export const KeptSmall: Story = { args: { freeDays: 1 } };
export const AfterAWeekThatDidNotHappen: Story = {
  args: { data: { ...WEEK, finished: [], plan: { ...PLAN, week: '2026-12-28' } } },
};
export const CarryingOn: Story = {
  args: { data: { ...WEEK, plan: { ...PLAN, week: '2026-12-28', carried: [SHELVES.id] } } },
};
export const Approved: Story = { args: { data: { ...WEEK, plan: PLAN } } };
export const EmptyOnPurpose: Story = {
  args: { data: { ...WEEK, plan: { ...PLAN, mode: 'recovery', objectives: [] } } },
};
