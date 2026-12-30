import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { CheckField } from '#src/components/core/CheckField/CheckField.tsx';

const meta = {
  component: CheckField,
  args: { label: 'Tell me when a real deadline is close', isChecked: true, onChange: fn() },
} satisfies Meta<typeof CheckField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Checked: Story = {};
export const Unchecked: Story = { args: { isChecked: false } };
