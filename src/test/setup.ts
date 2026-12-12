import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
// @ts-expect-error Node-Modul ohne @types/node im Projekt
import { CompressionStream as NodeCompress, DecompressionStream as NodeDecompress } from 'node:stream/web';

// jsdom bringt die Stream-Klassen nicht mit; Node hat sie. Nur im Test-Setup, nicht im Bundle.
if (typeof globalThis.CompressionStream === 'undefined') {
  Object.assign(globalThis, { CompressionStream: NodeCompress, DecompressionStream: NodeDecompress });
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});
