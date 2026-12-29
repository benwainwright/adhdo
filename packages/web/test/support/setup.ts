import * as matchers from '@testing-library/jest-dom/matchers';
import { cleanup } from '@testing-library/react';
import { afterEach, expect, vi } from 'bun:test';

expect.extend(matchers);
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
