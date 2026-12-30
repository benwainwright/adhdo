import type { Meta, StoryObj } from '@storybook/react-vite';
import { MainMenu } from '#src/components/domain/navigation/MainMenu/MainMenu.tsx';

const meta = { component: MainMenu } satisfies Meta<typeof MainMenu>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
