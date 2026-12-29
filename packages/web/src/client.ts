import type { AppType } from '@starter/api';
import { hc } from 'hono/client';

export function fetchApi(input: RequestInfo | URL, init: RequestInit = {}) {
  const method = init.method ?? (input instanceof Request ? input.method : 'GET');
  return fetch(input, method === 'GET' ? { cache: 'no-cache', ...init } : init);
}

export const client = hc<AppType>(location.origin, { fetch: fetchApi });
