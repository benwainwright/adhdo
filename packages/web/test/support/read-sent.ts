import type { stubApi } from './stub-api.ts';

export const readSent = (api: ReturnType<typeof stubApi>, method: string) =>
  api.fetch.mock.calls
    .filter(([, init]) => init?.method === method)
    .map(([, init]): unknown => JSON.parse(typeof init?.body === 'string' ? init.body : 'null'));
