import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Inbox } from '#src/components/features/inbox/Inbox/Inbox.tsx';

const meta = {
  component: Inbox,
  args: {
    state: {
      kind: 'ready',
      items: [
        { id: '1', text: 'book dentist', createdAt: '2026-12-30T12:00:00.000Z' },
        { id: '2', text: 'clean bathroom', createdAt: '2026-12-29T12:00:00.000Z' },
      ],
    },
    captured: [],
    notice: '',
    retry: fn(),
    add: fn(),
    saveAgain: fn(),
  },
} satisfies Meta<typeof Inbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Empty: Story = { args: { state: { kind: 'ready', items: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
export const Saving: Story = {
  args: { captured: [{ id: '3', text: 'renew passport', status: 'saving' }] },
};
export const FailedToSave: Story = {
  args: {
    captured: [{ id: '3', text: 'renew passport', status: 'failed' }],
    notice: 'Couldn’t save that. It’s still here, so you can try again.',
  },
};
