import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { HomePage } from '#src/pages/HomePage.tsx';

const meta = {
  component: HomePage,
  args: { capture: { captured: [], notice: '', add: fn(), saveAgain: fn() } },
} satisfies Meta<typeof HomePage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
