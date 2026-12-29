import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SignIn } from '#src/components/features/accounts/SignIn/SignIn.tsx';

const meta = { component: SignIn } satisfies Meta<typeof SignIn>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    signIn: fn(() => Promise.resolve('pending' as const)),
    register: fn(() => Promise.resolve('registered' as const)),
  },
};
export const Failing: Story = {
  args: {
    signIn: fn(() => Promise.resolve('refused' as const)),
    register: fn(() => Promise.resolve('taken' as const)),
  },
};
