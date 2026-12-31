import { Hono, type Context } from 'hono';
import { expect, it, vi } from 'bun:test';
import {
  declareEtag,
  declareNoEtag,
  declareResponseEtag,
  requireEtag,
} from '#src/app/answer-not-modified.ts';

it('rejects an undeclared GET before executing it, preserving 404s and writes', async () => {
  const handler = vi.fn(() => new Response('ok'));
  const app = new Hono()
    .onError((error, context) => context.text(error.message, 500))
    .use(requireEtag('build'))
    .get('/missing', handler)
    .post('/missing', handler);
  const response = await app.request('/missing');
  expect(response.status).toBe(500);
  expect(await response.text()).toContain('/missing');
  expect(handler).not.toHaveBeenCalled();
  expect(await app.request('/unknown')).toHaveProperty('status', 404);
  expect(await app.request('/missing', { method: 'POST' })).toHaveProperty('status', 200);
});

it('skips the handler only for the same representation', async () => {
  const handler = vi.fn(() => new Response('ok'));
  const app = new Hono().use(requireEtag('build')).get(
    '/read',
    declareEtag(() => 'v1'),
    handler,
  );
  const first = await app.request('/read');
  const headers = { 'if-none-match': first.headers.get('etag') as string };
  expect(await app.request('/read', { headers })).toHaveProperty('status', 304);
  expect(handler).toHaveBeenCalledTimes(1);
  expect(await app.request('/read?q=2', { headers })).toHaveProperty('status', 200);
});

it('gives each authenticated owner a separate tag', async () => {
  const app = new Hono<{ Variables: { user: string } }>()
    .use(async (context, next) => {
      context.set('user', String(context.req.header('cookie')));
      await next();
    })
    .use(requireEtag('build', (context) => String(context.get('user'))))
    .get(
      '/me',
      declareEtag(() => 'v1'),
      (context) => context.text(context.get('user')),
    );
  const first = await app.request('/me', { headers: { cookie: 'alice' } });
  const tag = String(first.headers.get('etag'));
  const alice = await app.request('/me', { headers: { cookie: 'alice', 'if-none-match': tag } });
  expect(alice.status).toBe(304);
  const bob = await app.request('/me', { headers: { cookie: 'bob', 'if-none-match': tag } });
  expect(bob.status).toBe(200);
  expect(await bob.text()).toBe('bob');
});

it('rejects a route with two generators but accepts overlapping routes', async () => {
  const handler = vi.fn((context: Context) => context.text('ok'));
  const app = new Hono()
    .onError((error, context) => context.text(error.message, 500))
    .use(requireEtag('build'))
    .get(
      '/both',
      declareEtag(() => 'first'),
      declareEtag(() => 'second'),
      handler,
    )
    .get(
      '/items/latest',
      declareEtag(() => 'latest'),
      handler,
    )
    .get(
      '/items/:id',
      declareEtag(() => 'item'),
      handler,
    );
  const response = await app.request('/both');
  expect(response.status).toBe(500);
  expect(await response.text()).toBe('Multiple ETag generators for GET /both');
  expect(handler).not.toHaveBeenCalled();
  expect(await app.request('/items/latest')).toHaveProperty('status', 200);
});

it('checks a live response on every request and returns an empty 304 for identical data', async () => {
  const handler = vi.fn(() => new Response('live'));
  const app = new Hono().use(requireEtag()).get('/live', declareResponseEtag, handler);
  const tagResponse = await app.request('/live');
  const tag = tagResponse.headers.get('etag') as string;
  const response = await app.request('/live', { headers: { 'if-none-match': tag } });
  expect(handler).toHaveBeenCalledTimes(2);
  expect(response.status).toBe(304);
  expect(response.headers.get('etag')).toBe(tag);
  expect(await response.text()).toBe('');
});

it('gives a failed response no tag, so that it is never reused', async () => {
  const app = new Hono().use(requireEtag('build')).get(
    '/read',
    declareEtag(() => 'v1'),
    (context) => context.text('unavailable', 503),
  );
  const response = await app.request('/read');
  expect(response.status).toBe(503);
  expect(response.headers.get('etag')).toBeNull();
  expect(await response.text()).toBe('unavailable');
});

it('allows explicit exemptions without caching the response', async () => {
  const app = new Hono()
    .use(requireEtag())
    .get('/external', declareNoEtag, (context) => context.text('live'));
  const response = await app.request('/external', { headers: { 'if-none-match': 'W/"previous"' } });
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(response.headers.get('etag')).toBeNull();
});
