import type { Meta, StoryObj } from '@storybook/react-vite';
import { AccessKeys } from '#src/components/features/settings/AccessKeys/AccessKeys.tsx';
import { KEYS } from '#stories/sample-keys.ts';

const meta = { component: AccessKeys, args: KEYS } satisfies Meta<typeof AccessKeys>;
export default meta;
type Story = StoryObj<typeof meta>;

const SECRET = 'adhdo_only-an-example-of-what-a-key-looks-like';

export const Ready: Story = {};
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const CreatedForPhone: Story = {
  args: { created: { secret: SECRET, access: 'capture' }, notice: { text: 'Key created.' } },
};
export const CreatedForAssistant: Story = {
  args: { created: { secret: SECRET, access: 'change' } },
};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
