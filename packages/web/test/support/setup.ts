import * as matchers from '@testing-library/jest-dom/matchers';
import { cleanup } from '@testing-library/react';
import { afterEach, expect, vi } from 'bun:test';

class DialogStandIn extends HTMLDialogElement {
  public override showModal() {
    this.open = true;
  }

  public override close() {
    this.open = false;
  }
}

const { showModal, close } = Object.getOwnPropertyDescriptors(DialogStandIn.prototype);
Object.defineProperties(HTMLDialogElement.prototype, { showModal, close });

function createResizeObserver(): ResizeObserver {
  return { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
}

Object.defineProperty(globalThis, 'ResizeObserver', { value: createResizeObserver });

expect.extend(matchers);
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});
