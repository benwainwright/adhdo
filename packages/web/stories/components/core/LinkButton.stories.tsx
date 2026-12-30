import type { Meta, StoryObj } from '@storybook/react-vite';
import { LinkButton } from '#src/components/core/LinkButton/LinkButton.tsx';

const meta = {
  component: LinkButton,
  args: { to: '/inbox', label: 'Sort a few' },
} satisfies Meta<typeof LinkButton>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
