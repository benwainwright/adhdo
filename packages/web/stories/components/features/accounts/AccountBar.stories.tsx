import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AccountBar } from '#src/components/features/accounts/AccountBar/AccountBar.tsx';

const meta = {
  component: AccountBar,
  args: { email: 'ada@example.com', hasFailedToSignOut: false, signOut: fn() },
} satisfies Meta<typeof AccountBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const LongEmail: Story = {
  args: { email: 'a-very-long-name-that-does-not-fit-beside-the-button-on-a-phone@example.com' },
};
export const FailedToSignOut: Story = { args: { hasFailedToSignOut: true } };
