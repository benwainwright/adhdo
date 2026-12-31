import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ConfirmButton } from '#src/components/core/ConfirmButton/ConfirmButton.tsx';

const meta = {
  component: ConfirmButton,
  args: {
    label: 'Remove',
    description: 'Remove the photo',
    consequence: 'You can’t undo this.',
    onConfirm: fn(),
  },
} satisfies Meta<typeof ConfirmButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const Bare: Story = { args: { look: 'bare' } };
