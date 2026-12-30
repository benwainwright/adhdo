import { recordId } from '@starter/core';
import type { Context } from 'hono';

const MATCHES_NOTHING = '00000000-0000-0000-0000-000000000000';

export function readPathId(context: Context) {
  const id = recordId.safeParse(context.req.param('id'));
  return id.success ? id.data : MATCHES_NOTHING;
}
