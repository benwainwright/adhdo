import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ResponsibilityForm } from '#src/components/domain/responsibilities/ResponsibilityForm/ResponsibilityForm.tsx';
import { CLEANING } from '#stories/sample-data.ts';

const meta = {
  component: ResponsibilityForm,
  args: {
    name: 'New responsibility',
    saveLabel: 'Save responsibility',
    start: {},
    save: fn(() => Promise.resolve()),
    close: fn(),
  },
} satisfies Meta<typeof ResponsibilityForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Editing: Story = { args: { name: 'Edit Clean the bathroom', start: CLEANING } };
