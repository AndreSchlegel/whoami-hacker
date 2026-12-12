/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import { configDefaults } from 'vitest/config';
import react from '@vitejs/plugin-react';

/**
 * Content-Security-Policy, nur im Build (siehe docs/reviews/2026-12-12-security.md, Befund 3.1).
 * GitHub Pages erlaubt keine eigenen Header, daher als Meta-Tag. Im Dev-Server würden
 * die React-Refresh-Präambel (Inline-Skript), HMR (WebSocket) und Inline-Styles blockiert.
 * Das Spiel braucht keinerlei Netzwerkzugriff: connect-src 'none', Modulepreload-Polyfill aus.
 */
export const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'none'",
  "manifest-src 'self'",
  "media-src 'none'",
  "object-src 'none'",
  "worker-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const cspPlugin: Plugin = {
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
  ],
};

export default defineConfig({
  plugins: [react(), cspPlugin],
  base: './',
  build: { modulePreload: { polyfill: false } },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // Worktrees paralleler Sessions nicht mittesten
    exclude: [...configDefaults.exclude, '.claude/**'],
  },
});
