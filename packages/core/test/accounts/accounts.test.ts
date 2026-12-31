import { expect, it } from 'bun:test';
import { credentials, registration } from '#src/index.ts';

it('treats an email as the same however it is typed', () => {
  expect(credentials.parse({ email: ' Ada@Example.com ', password: 'x' }).email).toBe(
    'ada@example.com',
  );
});

it.each([
  { email: 'ada', password: 'long enough password' },
  { email: 'ada@example.com', password: 'too short' },
  { email: 'ada@example.com', password: 'x'.repeat(129) },
])('refuses to register %o', (body) => {
  expect(registration.safeParse(body).success).toBe(false);
});
