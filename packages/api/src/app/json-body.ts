import type { Context, Env } from 'hono';
import { validator } from 'hono/validator';
import { HttpStatus } from '#src/http-status.ts';

interface Schema<Body> {
  safeParse(value: unknown): { success: true; data: Body } | { success: false };
}

export type JsonContext<Body, Environment extends Env = Env> = Context<
  Environment,
  string,
  { in: { json: Body }; out: { json: Body } }
>;

export const validateJsonBody = <Body>(schema: Schema<Body>) =>
  validator('json', (value, context) => {
    const result = schema.safeParse(value);
    return result.success
      ? result.data
      : context.json({ error: 'Invalid request' }, HttpStatus.BadRequest);
  });
