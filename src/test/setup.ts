// Setup file for vitest
// Runs before all tests
import { expect, afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Ensure we have a mock localStorage if needed
if (!global.localStorage) {
  global.localStorage = {
    getItem: (_key: string) => null,
    setItem: () => {},
    removeItem: () => {},
    clear: () => {},
    key: (_: number) => null,
    length: 0,
  } as any;
}

// Add custom matchers
expect.extend({
  toBeInTheDocument(received: Element | null) {
    const pass = received !== null && received.ownerDocument && received.ownerDocument.documentElement.contains(received);
    return {
      pass,
      message: () =>
        pass
          ? `expected element not to be in the document`
          : `expected element to be in the document`,
    };
  },
});
