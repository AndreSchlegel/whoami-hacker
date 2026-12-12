import { describe, expect, it } from 'vitest';
import { onOpenAppRequest, onTerminalSuggest, requestOpenApp, suggestTerminalIfOpened } from './bridge';

describe('Review: Brücke verwirft Vorschläge, wenn das Terminal nicht aufgeht', () => {
  it('Desktop lehnt ab → kein gemerkter Vorschlag für später', () => {
    const off = onOpenAppRequest(() => false);
    expect(suggestTerminalIfOpened('ls')).toBe(false);
    off();
    const got: string[] = [];
    const stop = onTerminalSuggest((t) => void got.push(t));
    expect(got).toEqual([]);
    stop();
  });

  it('Desktop öffnet → der Vorschlag kommt an, auch wenn das Terminal erst danach erscheint', () => {
    const off = onOpenAppRequest(() => true);
    expect(suggestTerminalIfOpened('cat x')).toBe(true);
    off();
    const got: string[] = [];
    const stop = onTerminalSuggest((t) => void got.push(t));
    expect(got).toEqual(['cat x']);
    stop();
  });

  it('requestOpenApp meldet, ob ein Zuhörer geöffnet hat', () => {
    const off = onOpenAppRequest((app) => app === 'mail');
    expect(requestOpenApp('mail')).toBe(true);
    expect(requestOpenApp('terminal')).toBe(false);
    off();
  });
});
