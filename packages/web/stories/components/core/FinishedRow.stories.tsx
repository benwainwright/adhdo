import type { Meta, StoryObj } from '@storybook/react-vite';
import { FinishedRow } from '#src/components/core/FinishedRow/FinishedRow.tsx';

const meta = {
  component: FinishedRow,
  args: { text: 'Water the plants', when: 'Thu 7 Jan' },
} satisfies Meta<typeof FinishedRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const LongText: Story = {
  args: { text: 'Ring the bank about the missing statement and ask them to send another copy' },
};
