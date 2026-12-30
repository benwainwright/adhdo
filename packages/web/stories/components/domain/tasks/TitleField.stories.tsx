import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TitleField } from '#src/components/domain/tasks/TitleField.tsx';

const meta = {
  component: TitleField,
  args: { value: '', setValue: fn() },
} satisfies Meta<typeof TitleField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Filled: Story = { args: { value: 'Renew passport' } };
