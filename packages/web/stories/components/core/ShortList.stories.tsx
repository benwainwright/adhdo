import type { Meta, StoryObj } from '@storybook/react-vite';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';

const meta = {
  component: ShortList<{ id: string }>,
  args: {
    name: 'Letters',
    items: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    limit: 2,
    children: ({ id }: { id: string }) => id,
  },
} satisfies Meta<typeof ShortList<{ id: string }>>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Shortened: Story = {};
export const Whole: Story = { args: { limit: 5 } };
