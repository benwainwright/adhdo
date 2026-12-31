import type { Meta, StoryObj } from '@storybook/react-vite';
import { HomePage } from '#src/pages/HomePage.tsx';
import { TODAY } from '#stories/sample-today.ts';

const meta = {
  component: HomePage,
  args: TODAY,
} satisfies Meta<typeof HomePage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
