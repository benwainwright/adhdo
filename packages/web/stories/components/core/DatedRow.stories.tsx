import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatedRow } from '#src/components/core/DatedRow/DatedRow.tsx';

const meta = {
  component: DatedRow,
  args: { when: '19:00 to 21:00', text: 'Dinner with Sam' },
} satisfies Meta<typeof DatedRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const WithDetail: Story = {
  args: { when: 'Thu 7 Jan', text: 'Training day', detail: 'All day' },
};
