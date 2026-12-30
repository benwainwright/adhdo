import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppFrame } from '#src/components/domain/navigation/AppFrame/AppFrame.tsx';

const meta = {
  component: AppFrame,
  args: { children: <main>A page</main> },
} satisfies Meta<typeof AppFrame>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
