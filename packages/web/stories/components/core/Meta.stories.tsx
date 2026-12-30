import type { Meta as StoryMeta, StoryObj } from '@storybook/react-vite';
import { Meta } from '#src/components/core/Meta/Meta.tsx';

const meta = {
  component: Meta,
  args: { items: ['Part of build shelves', 'about 20 min, low energy'] },
} satisfies StoryMeta<typeof Meta>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const Marked: Story = { args: { mark: 'Deadline Thu 31 Dec' } };
