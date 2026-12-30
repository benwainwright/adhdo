import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SettingsPage } from '#src/pages/SettingsPage.tsx';

const meta = {
  component: SettingsPage,
  args: {
    person: { email: 'ada@example.com', hasFailedToSignOut: false, signOut: fn() },
    accounts: undefined,
  },
} satisfies Meta<typeof SettingsPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Member: Story = {};
export const Administrator: Story = {
  args: {
    accounts: {
      state: {
        kind: 'ready',
        accounts: [{ id: '1', email: 'grace@example.com', role: 'member', status: 'pending' }],
      },
      notice: '',
      retry: fn(),
      approve: fn(),
    },
  },
};
