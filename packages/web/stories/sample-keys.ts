import { fn } from 'storybook/test';

export const PHONE_KEY = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  name: 'My phone',
  access: 'capture' as const,
  createdAt: '2027-01-01T12:00:00.000Z',
  lastUsedAt: '2027-01-04T09:00:00.000Z',
};

export const CLAUDE_KEY = {
  ...PHONE_KEY,
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  name: 'Claude',
  access: 'change' as const,
  lastUsedAt: null,
};

export const KEYS = {
  state: { kind: 'ready' as const, data: [PHONE_KEY, CLAUDE_KEY] },
  created: undefined,
  origin: 'https://adhdo.example',
  notice: { text: '' },
  create: fn(() => Promise.resolve()),
  remove: fn(),
  copy: fn(),
  close: fn(),
  retry: fn(),
};
