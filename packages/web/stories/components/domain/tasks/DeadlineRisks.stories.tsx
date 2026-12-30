import type { Meta, StoryObj } from '@storybook/react-vite';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import { CLOCK, TAX } from '#stories/sample-data.ts';
import { TODAY } from '#stories/sample-today.ts';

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

export const Ready: StoryObj<typeof meta> = {};
