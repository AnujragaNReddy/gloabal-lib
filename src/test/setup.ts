import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Node 25+ ships its own `localStorage` global, which hides jsdom's and is
// undefined unless Node is started with --localstorage-file. Give tests a
// working in-memory Storage either way.
function memoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (k) => data.get(k) ?? null,
    key: (i) => [...data.keys()][i] ?? null,
    removeItem: (k) => void data.delete(k),
    setItem: (k, v) => void data.set(k, String(v)),
  };
}
let storageWorks = false;
try {
  storageWorks = typeof window.localStorage?.setItem === 'function';
} catch {
  storageWorks = false;
}
if (!storageWorks) {
  const storage = memoryStorage();
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
}

afterEach(() => {
  cleanup();
});
