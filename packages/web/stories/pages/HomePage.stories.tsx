import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { HomePage } from '#src/pages/HomePage.tsx';

const greeting = { message: 'Hello from Storybook' };

const meta = {
  component: HomePage,
  args: {
    heading: 'Welcome',
    welcome: { state: { kind: 'ready', greeting }, retry: fn() },
    inbox: {
      state: { kind: 'ready', items: [] },
      captured: [],
      notice: '',
      retry: fn(),
      add: fn(),
      saveAgain: fn(),
    },
    person: { email: 'ada@example.com', hasFailedToSignOut: false, signOut: fn() },
    accounts: undefined,
  },
} satisfies Meta<typeof HomePage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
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
export const Loading: Story = {
  args: { heading: '…', welcome: { state: { kind: 'loading' }, retry: fn() } },
};
export const Failed: Story = { args: { welcome: { state: { kind: 'failed' }, retry: fn() } } };
