import { Hono } from 'hono';
import { hc, type InferResponseType } from 'hono/client';
import type { AppType } from '#src/index.ts';
import { expect, expectTypeOf, it, vi } from 'bun:test';
import { requireEtag } from '#src/app/answer-not-modified.ts';
import { createWithData } from '#src/data/with-data.ts';

function setup() {
  const users = {
    getRevision: vi.fn(() => Promise.resolve(1)),
    findUser: String,
    saveUser: vi.fn(),
    helper: true,
  };
  const posts = { getRevision: vi.fn(), deletePost: vi.fn(), listPosts: () => ['post'] };
  const withData = createWithData({ users, posts });
  const app = new Hono().use(requireEtag());
  return { users, posts, withData, app };
}

it('revalidates using only declared revisions and the additional request input', async () => {
  const { app, users, posts, withData } = setup();
  const handled = vi.fn();
  app.get(
    '/',
    withData(
      { read: ['users'], addToEtag: (context) => context.req.header('language') },
      (repositories, context) => {
        expectTypeOf(repositories).toEqualTypeOf<{
          users: Pick<typeof users, 'getRevision' | 'findUser'>;
        }>();
        expect(Object.keys(repositories)).toEqual(['users']);
        handled();
        return context.text(repositories.users.findUser(1));
      },
    ),
  );
  const response = await app.request('/');
  expect(await response.text()).toBe('1');
  const headers = { 'if-none-match': String(response.headers.get('etag')) };
  expect(await app.request('/', { headers })).toHaveProperty('status', 304);
  expect(handled).toHaveBeenCalledTimes(1);
  expect(await app.request('/', { headers: { ...headers, language: 'de' } })).toHaveProperty(
    'status',
    200,
  );
  users.getRevision.mockResolvedValue(2);
  expect(await app.request('/', { headers })).toHaveProperty('status', 200);
  expect(posts.getRevision).not.toHaveBeenCalled();
});

it('infers each access mode independently and never skips writes', async () => {
  const { app, users, posts, withData } = setup();
  app.get(
    '/',
    withData({ write: ['users'], readWrite: ['posts'] }, (data, context) => {
      expectTypeOf(data.users).toEqualTypeOf<Pick<typeof users, 'saveUser'>>();
      expectTypeOf<keyof typeof data.posts>().toEqualTypeOf<keyof typeof posts>();
      data.users.saveUser(data.posts.listPosts());
      data.posts.deletePost();
      return context.text('done');
    }),
  );
  const response = await app.request('/');
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(users.saveUser).toHaveBeenCalledWith(['post']);
  expect(posts.deletePost).toHaveBeenCalledOnce();
  expect(posts.getRevision).not.toHaveBeenCalled();
});

it('allows an empty declaration without caching', async () => {
  const { app, withData } = setup();
  app.get(
    '/',
    withData({}, (data, context) => context.json(data)),
  );
  const response = await app.request('/');
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(await response.json()).toEqual({});
});

it('combines reader and writer permissions without caching', async () => {
  const { app, users, withData } = setup();
  app.get(
    '/',
    withData({ read: ['users'], write: ['users'] }, ({ users: access }, context) => {
      expectTypeOf<keyof typeof access>().toEqualTypeOf<'saveUser' | 'findUser' | 'getRevision'>();
      access.saveUser(access.findUser(1));
      return context.text('done');
    }),
  );
  const response = await app.request('/');
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(users.getRevision).not.toHaveBeenCalled();
});

it('runs a readWrite handler even with a matching read validator', async () => {
  const { users, posts, withData } = setup();
  const read = new Hono().use(requireEtag('build')).get(
    '/',
    withData({ read: ['users'] }, (_data, context) => context.text('ok')),
  );
  const first = await read.request('/');
  const headers = { 'if-none-match': String(first.headers.get('etag')) };
  const mixed = new Hono().use(requireEtag('build')).get(
    '/',
    withData({ read: ['users'], readWrite: ['posts'] }, (data, context) => {
      data.posts.deletePost();
      return context.text(data.users.findUser(1));
    }),
  );
  const response = await mixed.request('/', { headers });
  expect(response.status).toBe(200);
  expect(response.headers.get('cache-control')).toBe('no-store');
  expect(response.headers.get('etag')).toBeNull();
  expect(users.getRevision).toHaveBeenCalledOnce();
  expect(posts.deletePost).toHaveBeenCalledOnce();
});

it('preserves success and error response types on the Hono client', () => {
  const client = hc<AppType>('https://example.test');
  expect(client.api.greeting.$url().pathname).toBe('/api/greeting');
  expect(client.api.settings.$url().pathname).toBe('/api/settings');
  type GetGreeting = typeof client.api.greeting.$get;
  expectTypeOf<InferResponseType<GetGreeting, 200>>().toEqualTypeOf<{ message: string }>();
  expectTypeOf<InferResponseType<GetGreeting, 503>>().toEqualTypeOf<{ error: string }>();
  expectTypeOf<InferResponseType<typeof client.api.settings.$get, 200>>().toEqualTypeOf<{
    heading: string;
  }>();
});
