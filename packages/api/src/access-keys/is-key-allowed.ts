import type { KeyAccess } from '@starter/core';

export const MCP_PATH = '/api/mcp';

const PARTS_TO_AREA = 3;
const CAPTURE_PATH = '/api/inbox';
const CHANGEABLE = new Set(['inbox', 'tasks', 'projects', 'responsibilities']);
const READABLE = new Set([...CHANGEABLE, 'notes', 'plans', 'check-ins']);

interface KeyRequest {
  readonly method: string;
  readonly path: string;
}

export function isKeyAllowed(access: KeyAccess, { method, path }: KeyRequest) {
  const area = String(path.split('/', PARTS_TO_AREA).at(-1));
  if (access === 'capture') {
    return method === 'POST' && path === CAPTURE_PATH;
  }
  if (path === MCP_PATH || (method === 'GET' && READABLE.has(area))) {
    return true;
  }
  return access === 'change' && CHANGEABLE.has(area);
}
