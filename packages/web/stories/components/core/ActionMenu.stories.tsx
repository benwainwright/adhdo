import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import { fn } from 'storybook/test';
import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import { DELETE } from '#src/components/core/ButtonRow/delete-look.ts';
import { Card } from '#src/components/core/Card/Card.tsx';

const meta = {
  component: ActionMenu,
  args: {
    subject: 'Renew passport',
    actions: [
      { label: 'Edit', onPress: fn() },
      { ...DELETE, onPress: fn() },
    ],
    children: (more: ReactNode) => (
      <Card name="Renew passport" aside={more}>
        <p>Renew passport</p>
      </Card>
    ),
  },
} satisfies Meta<typeof ActionMenu>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
