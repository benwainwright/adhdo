import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Capture } from '#src/components/features/inbox/Capture/Capture.tsx';

const meta = {
  component: Capture,
  args: { captured: [], notice: '', add: fn(), saveAgain: fn() },
} satisfies Meta<typeof Capture>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Shared: Story = {
  args: { start: { text: 'A recipe to try https://example.com/soup', isAsked: true } },
};
export const Saving: Story = {
  args: { captured: [{ id: '3', text: 'renew passport', status: 'saving' }] },
};
export const FailedToSave: Story = {
  args: {
    captured: [{ id: '3', text: 'renew passport', status: 'failed' }],
    notice: 'Couldn’t save that. It’s still here, so you can try again.',
  },
};
