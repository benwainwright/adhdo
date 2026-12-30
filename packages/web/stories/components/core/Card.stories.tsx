import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card } from '#src/components/core/Card/Card.tsx';

const meta = {
  component: Card,
  args: { name: 'Renew passport', children: <p>Renew passport</p> },
} satisfies Meta<typeof Card>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
export const Finishable: StoryObj<typeof meta> = {
  args: { finish: () => undefined, aside: <span>Beside</span>, below: <span>Below</span> },
};
