import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FormFrame } from '#src/components/core/FormFrame/FormFrame.tsx';

const meta = {
  component: FormFrame,
  args: {
    name: 'New task',
    saveLabel: 'Save task',
    problem: '',
    isSaving: false,
    submit: fn(() => Promise.resolve()),
    close: fn(),
    children: <p>The fields go here.</p>,
  },
} satisfies Meta<typeof FormFrame>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const WholePage: Story = { args: { isWholePage: true } };
export const Problem: Story = { args: { problem: 'Give it a title.' } };
export const Saving: Story = { args: { isSaving: true } };
