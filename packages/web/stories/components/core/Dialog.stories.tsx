import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Dialog } from '#src/components/core/Dialog/Dialog.tsx';

const meta = {
  component: Dialog,
  args: { name: 'A small question', isOpen: true, close: fn(), children: <p>Something to say.</p> },
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
export const Closed: Story = { args: { isOpen: false } };
