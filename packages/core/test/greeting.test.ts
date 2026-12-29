import { expect, it } from 'bun:test';
import { greeting, hasText } from '#src/index.ts';

it('accepts only nonempty messages', () => {
  expect(greeting.parse({ message: 'Hello' })).toEqual({ message: 'Hello' });
  expect(greeting.safeParse({ message: '' }).success).toBe(false);
  expect(hasText('hello')).toBe(true);
  expect(hasText('')).toBe(false);
  expect(hasText(undefined)).toBe(false);
});
