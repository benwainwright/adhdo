import type { Meta, StoryObj } from '@storybook/react-vite';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import { CLOCK, PASSPORT, TAX } from '#stories/sample-data.ts';
import { TODAY } from '#stories/sample-today.ts';

const TALK = { ...TAX, title: 'Write the talk', dueDate: '2027-01-08', estimateMinutes: 90 };

const meta = {
  component: DeadlineRisks,
  args: {
    tasks: [
      { ...TAX, dueDate: '2027-01-06' },
      { ...TAX, id: 'missed', title: 'Return the parcel', dueDate: '2027-01-02' },
      { ...TAX, id: 'third', title: 'Pay the fine', dueDate: '2027-01-05' },
    ],
    clock: CLOCK,
    actions: TODAY.actions.tasks,
  },
} satisfies Meta<typeof DeadlineRisks>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const NeedsAStart: Story = { args: { tasks: [TALK] } };
export const AfterAnother: Story = {
  args: { tasks: [{ ...TALK, dependsOn: [PASSPORT.id] }, PASSPORT] },
};
export const Started: Story = {
  args: { tasks: [TALK, { ...PASSPORT, title: 'Pick a subject', parentId: TALK.id }] },
};
