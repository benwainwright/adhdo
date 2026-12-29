import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SignInPage } from '#src/pages/SignInPage.tsx';

const meta = {
  component: SignInPage,
  args: {
    retry: fn(),
    signIn: fn(() => Promise.resolve('pending' as const)),
    register: fn(() => Promise.resolve('registered' as const)),
  },
} satisfies Meta<typeof SignInPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SignedOut: Story = { args: { kind: 'signedOut' } };
export const Loading: Story = { args: { kind: 'loading' } };
export const Failed: Story = { args: { kind: 'failed' } };
