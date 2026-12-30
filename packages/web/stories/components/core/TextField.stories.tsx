import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TextField } from '#src/components/core/TextField/TextField.tsx';

const meta = { component: TextField, args: { onChange: fn() } } satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Email: Story = {
  args: {
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'username',
    value: 'ada@example.com',
  },
};
export const Text: Story = {
  args: {
    name: 'capture',
    label: 'What’s on your mind?',
    type: 'text',
    autoComplete: 'off',
    value: 'book dentist',
  },
};
export const EmptyPassword: Story = {
  args: {
    name: 'password',
    label: 'Password',
    type: 'password',
    autoComplete: 'current-password',
    value: '',
  },
};
