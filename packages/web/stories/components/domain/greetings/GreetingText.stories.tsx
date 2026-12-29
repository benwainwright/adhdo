import type { Meta, StoryObj } from '@storybook/react-vite';
import { GreetingText } from '#src/components/domain/greetings/GreetingText.tsx';

const meta = { component: GreetingText } satisfies Meta<typeof GreetingText>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { message: 'Hello from Storybook' } };
