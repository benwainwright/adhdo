import type { AccessKey, KeyAccess } from '@starter/core';
import { formatDay } from '#src/lib/format.ts';

export const ACCESS_CHOICES: readonly { readonly value: KeyAccess; readonly label: string }[] = [
  { value: 'capture', label: 'Add to my inbox, and nothing else' },
  { value: 'read', label: 'See my tasks, projects and plan' },
  { value: 'change', label: 'See them and change them' },
];

function describeAccess(access: KeyAccess) {
  switch (access) {
    case 'capture': {
      return 'Can only add to your inbox';
    }
    case 'read': {
      return 'Can see your tasks, projects and plan';
    }
    case 'change': {
      return 'Can see and change your tasks and projects';
    }
  }
}

export function describeKey({ access, lastUsedAt }: AccessKey) {
  const used = lastUsedAt === null ? 'not used yet' : `last used ${formatDay(lastUsedAt)}`;
  return `${describeAccess(access)}, ${used}.`;
}

export function describeUse(access: KeyAccess, origin: string) {
  return access === 'capture'
    ? `In a phone shortcut, send a POST request to ${origin}/api/inbox with the header “Authorization” set to “Bearer” and this key, and a JSON body with “text”.`
    : `In Claude or another assistant, add an MCP server at ${origin}/api/mcp with the header “Authorization” set to “Bearer” and this key.`;
}
