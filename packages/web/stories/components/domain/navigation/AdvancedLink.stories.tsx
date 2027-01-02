import type { Meta, StoryObj } from '@storybook/react-vite';
import { AdvancedLink } from '#src/components/domain/navigation/AdvancedLink.tsx';

const meta = {
  component: AdvancedLink,
  args: { to: '/tasks/new', draft: { title: 'Renew passport' } },
} satisfies Meta<typeof AdvancedLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
