import type { Meta, StoryObj } from '@storybook/react-vite';
import { ListChecks } from 'lucide-react';
import { Empty } from '#src/components/core/Empty/Empty.tsx';

const meta = {
  component: Empty,
  args: { icon: ListChecks, text: 'No tasks at the moment.' },
} satisfies Meta<typeof Empty>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
