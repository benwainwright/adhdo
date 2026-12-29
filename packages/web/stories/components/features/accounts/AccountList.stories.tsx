import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AccountList } from '#src/components/features/accounts/AccountList/AccountList.tsx';

const meta = {
  component: AccountList,
  args: { notice: '', retry: fn(), approve: fn() },
} satisfies Meta<typeof AccountList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: {
    state: {
      kind: 'ready',
      accounts: [
        { id: '1', email: 'ada@example.com', role: 'member', status: 'pending' },
        { id: '2', email: 'admin@example.com', role: 'admin', status: 'active' },
      ],
    },
  },
};
export const FailedApproval: Story = {
  args: { ...Ready.args, notice: 'Couldn’t approve ada@example.com. Try again.' },
};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
