import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { EffortFields } from '#src/components/domain/tasks/EffortFields.tsx';

const meta = {
  component: EffortFields,
  args: { estimate: '20', effort: 'low', setValue: fn() },
} satisfies Meta<typeof EffortFields>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
