import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { loadExplainer } from '../ui/explainer/lazy';
// @ts-expect-error Node-Modul ohne @types/node im Projekt
import { CompressionStream as NodeCompress, DecompressionStream as NodeDecompress } from 'node:stream/web';

// jsdom bringt die Stream-Klassen nicht mit; Node hat sie. Nur im Test-Setup, nicht im Bundle.
if (typeof globalThis.CompressionStream === 'undefined') {
  Object.assign(globalThis, { CompressionStream: NodeCompress, DecompressionStream: NodeDecompress });
}

// Erklärvideos sind ein eigener Chunk (ui/explainer/lazy.tsx). Im Test vorab laden, damit Player und Kartenbilder wie
// im Spiel nach dem ersten Laden sofort zeichnen; das Nachladen selbst prüft lazy.test.tsx.
await loadExplainer();

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});
