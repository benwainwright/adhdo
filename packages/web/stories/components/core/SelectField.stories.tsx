import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SelectField } from '#src/components/core/SelectField.tsx';

const meta = {
  component: SelectField,
  args: {
    label: 'Energy it needs',
    options: [
      { value: 'low', label: 'Low' },
      { value: 'high', label: 'High' },
    ],
    value: 'low',
    onChange: fn(),
  },
} satisfies Meta<typeof SelectField>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
