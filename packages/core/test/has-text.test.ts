import { expect, it } from 'bun:test';
import { hasText } from '#src/index.ts';

it('tells text from nothing', () => {
  expect(hasText('hello')).toBe(true);
  expect(hasText('')).toBe(false);
  expect(hasText(undefined)).toBe(false);
});
