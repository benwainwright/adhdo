import { drizzle } from 'drizzle-orm/node-postgres';
import { createApp } from '#src/app.ts';

export const apiRoutes = () =>
  createApp(drizzle.mock())
    .routes.filter(({ method }) => method !== 'ALL')
    .map(({ method, path }) => ({ method, path }));
