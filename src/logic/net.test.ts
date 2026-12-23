import { afterEach, describe, expect, it, vi } from 'vitest';
import { parseTarget, resolveTarget, visibleDevices, routerClients, initialNetState, discover, scanScope, canPing } from './net';
import { initialTerminal, renderTermLine, runCommand, sanitizeTermLine, type RunContext } from './terminal';
import { KISTE, KISTE_NET } from '../content/de/kiste';
import { NET_LINE_KEYS, type NetState, type Style, type TermLine } from '../engine/types';

const ALL = ['help', 'whoami', 'clear', 'pwd', 'ls', 'cd', 'cat', 'ps', 'kill', 'grep', 'ipconfig', 'ping', 'router', 'scan', 'nslookup', 'traceroute'];
const REMOTE = { host: 'kiste-pc' as const, cwd: '/home/kiste', killed: [], granted: [] };
const ctx = (over: Partial<RunContext> = {}): RunContext => ({
  commands: ALL,
  flags: ['m3.dns.open'],
  name: 'Nova',
  style: 'admin',
  remote: REMOTE,
  net: initialNetState(KISTE_NET),
  ...over,
});
/** Führt einen Befehl aus und liefert Ausgabe (ohne Echo), Ereignisse, Fehlversuch und neues Netz. */
function run(raw: string, over: Partial<RunContext> = {}) {
  const r = runCommand(raw, initialTerminal(), ctx(over));
  const lines = r.terminal.lines.slice(2); // Willkommen + Echo
  return { ...r, lines, text: lines.map(renderTermLine).join('\n') };
}
const fixed = (): NetState => ({ ...initialNetState(KISTE_NET), dns: 'isp-dns' });

describe('3.1 parseTarget und resolveTarget', () => {
  const st = initialNetState(KISTE_NET);
  it.each([
    ['10.0.0.1', 'device'],
    ['10.0.0.300', 'invalid'],
    ['010.0.0.1', 'invalid'],
    ['drucker-bueor', 'unknownName'],
    ['kiste.example', 'noDns'],
    ['example.com', 'outside'],
    ['8.8.8.8', 'outside'],
    ['192.0.2.99', 'outside'],
    ['10.0.0.99', 'unknownIp'],
    ['__proto__', 'invalid'],
    ['constructor', 'unknownName'],
    ['toString', 'unknownName'],
    ['hasOwnProperty', 'unknownName'],
  ])('%s → %s', (input, kind) => {
    const t = parseTarget(input);
    const r = t.kind === 'invalid' ? { kind: 'invalid' } : resolveTarget(KISTE_NET, st, input);
    expect(r.kind).toBe(kind);
  });

  it('Vorschlag für Tippfehler, Kürzung auf 64 Zeichen, Schreibweise egal', () => {
    const r = resolveTarget(KISTE_NET, st, 'drucker-bueor');
    expect(r).toMatchObject({ kind: 'unknownName', suggestion: 'drucker-buero' });
    expect(parseTarget('a'.repeat(200)).kind).toBe('invalid');
    expect(parseTarget('Kiste-Router')).toEqual({ kind: 'name', name: 'kiste-router', dotted: false });
    expect(resolveTarget(KISTE_NET, fixed(), 'kiste.example')).toMatchObject({ kind: 'device' });
  });
});

describe('3.2 Sichtbarkeit und Scope', () => {
  const counts: Record<Style, [number, number]> = { user: [3, 2], admin: [5, 3], root: [7, 4] };
  it.each(Object.entries(counts) as Array<[Style, [number, number]]>)('Stil %s: Treff + Gäste neben Router und eigenem Gerät', (style, [treff, guests]) => {
    const list = routerClients(KISTE_NET, style);
    expect(list.filter((d) => d.kind === 'treff')).toHaveLength(treff);
    expect(list.filter((d) => d.kind === 'guest')).toHaveLength(guests);
    expect(list.some((d) => d.kind === 'self')).toBe(true);
  });

  it('Stilwechsel: gleiche IDs, nur die Sichtbarkeit ändert sich', () => {
    const all = discover(KISTE_NET, initialNetState(KISTE_NET), KISTE_NET.devices.map((d) => d.id));
    const user = visibleDevices(KISTE_NET, 'user', all).map((d) => d.id);
    const root = visibleDevices(KISTE_NET, 'root', all).map((d) => d.id);
    expect(root).toEqual(expect.arrayContaining(user));
    expect(root.length).toBeGreaterThan(user.length);
  });

  it('Gäste nie anpingbar oder scanbar, Internet nur anpingbar', () => {
    for (const d of KISTE_NET.devices) {
      if (d.kind === 'guest') {
        expect(canPing(d)).toBe(false);
        expect(scanScope(d)).toBe('guest');
      }
      if (d.kind === 'internet') expect(scanScope(d)).toBe('internet');
    }
  });
});

describe('3.3 ipconfig und ping', () => {
  afterEach(() => vi.restoreAllMocks());

  it.each(['ipconfig', 'ip', 'ip addr', 'ifconfig'])('%s zeigt Adresse, Gateway, DNS und entdeckt Router', (cmd) => {
    const r = run(cmd);
    expect(r.text).toContain('10.0.0.23');
    expect(r.text).toContain('Gateway:     10.0.0.1');
    expect(r.text).toContain('DNS-Server:  10.0.0.53');
    expect(r.events).toContain('terminal:ipconfig');
    expect(r.net!.discovered).toEqual(['self', 'router']);
  });

  it('ping Router: feste Zeiten, ping.ok', () => {
    const r = run('ping 10.0.0.1');
    expect(r.events).toContain('ping.ok:router');
    expect(r.text).toMatch(/Zeit 2 ms/);
    expect(run('ping 10.0.0.1').text).toBe(r.text);
  });

  it('ping 10.0.0.53: keine Antwort, Geist entdeckt', () => {
    const r = run('ping 10.0.0.53');
    expect(r.events).toContain('ping.lost:alt-dns');
    expect(r.text).toMatch(/keine Antwort/);
  });

  it('ping 10.0.0.101 (Gast): Scope-Erklärung, kein Fehlversuch', () => {
    const r = run('ping 10.0.0.101');
    expect(r.events).toContain('net.denied:g-mia');
    expect(r.failed).toBeFalsy();
    expect(r.text).toMatch(/Gast/);
  });

  it('ping 8.8.8.8: Übungs-Hinweis, keine Netzwerk-API', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const r = run('ping 8.8.8.8');
    expect(r.events).toContain('net.outside');
    expect(r.failed).toBeFalsy();
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('ping ohne Ziel und mit Unsinn', () => {
    expect(run('ping').text).toMatch(/Welches Gerät/);
    expect(run('ping 10.0.0.300').text).toMatch(/keine Adresse/);
    expect(run('ping 10.0.0.99')).toMatchObject({ failed: true, events: expect.arrayContaining(['net.unknown']) });
  });
});

describe('3.4 router', () => {
  it.each([
    ['user', true],
    ['admin', true],
    ['root', false],
  ] as Array<[Style, boolean]>)('Übersicht im Stil %s (Anbieter-DNS: %s)', (style, provider) => {
    const r = run('router', { style });
    expect(r.text).toContain('Büro und Gäste gemeinsam');
    expect(r.text).toContain('Kiste-WLAN');
    expect(r.text.includes('DNS des Anbieters: 192.0.2.53')).toBe(provider);
    expect(r.lines.length).toBeLessThanOrEqual(20);
  });

  it('router geraete mit Vermerk „Gast“, höchstens 20 Zeilen', () => {
    const r = run('router geraete', { style: 'root' });
    expect(r.text).toMatch(/Handy-von-Mia\s+10\.0\.0\.101\s+Gast/);
    expect(r.lines.length).toBeLessThanOrEqual(20);
  });

  it('router passwort und router __proto__ sind gesperrt, ohne Fehlversuch', () => {
    for (const cmd of ['router passwort', 'router __proto__', 'router wlan']) {
      const r = run(cmd);
      expect(r.events).toContain('cmd.blocked:router');
      expect(r.failed).toBeFalsy();
      expect(r.text).toMatch(/nicht im Auftrag/);
    }
  });

  it('router geraete | grep gast filtert und behält die Kopfzeile', () => {
    const r = run('router geraete | grep gast');
    expect(r.text).toMatch(/Verbundene Geräte/);
    expect(r.lines.filter((l) => l.key === 'router.dev').every((l) => /Gast/.test(renderTermLine(l)))).toBe(true);
    expect(r.lines.filter((l) => l.key === 'router.dev')).toHaveLength(3);
  });
});

describe('3.5 scan', () => {
  it.each(['user', 'admin', 'root'] as Style[])('Kamera: Port 23 im Stil %s', (style) => {
    const r = run(`scan ${KISTE.targetIp}`, { style });
    expect(r.text).toMatch(/23\/telnet/);
    expect(r.events).toContain('scan.done:cam');
    expect(r.net!.scanned).toEqual(['cam']);
  });

  it('Bedeutung je Stil: user warnt, root nur Port und Dienst', () => {
    expect(run(`scan ${KISTE.targetIp}`, { style: 'user' }).text).toMatch(/Achtung/);
    expect(run(`scan ${KISTE.targetIp}`, { style: 'admin' }).text).toMatch(/23\D.*Fernzugang, unverschlüsselt/);
    expect(run(`scan ${KISTE.targetIp}`, { style: 'root' }).text).not.toMatch(/Achtung|Fernzugang/);
  });

  it('Drucker, NAS (Port 22 in root), Gast, Internet-Station, scan constructor', () => {
    expect(run('scan 10.0.0.31').text).toMatch(/631\/ipp/);
    expect(run('scan 10.0.0.50', { style: 'root' }).text).toMatch(/22\/ssh/);
    expect(run('scan 10.0.0.102').events).toContain('net.denied:g-ben');
    const internet = run('scan 192.0.2.1');
    expect(internet.events).toContain('net.denied:isp-gw');
    expect(internet.failed).toBeFalsy();
    expect(run('scan constructor')).toMatchObject({ failed: true, events: expect.arrayContaining(['net.unknown']) });
  });
});

describe('3.6 nslookup und router dns', () => {
  it('Lösungsfolge: Zeitüberschreitung, Antwort über den Anbieter, Wechsel', () => {
    const a = run('nslookup kiste.example');
    expect(a.events).toContain('dns.timeout:alt-dns');
    expect(a.net!.discovered).toContain('alt-dns');
    const b = run(`nslookup kiste.example ${KISTE.providerDnsIp}`);
    expect(b.events).toContain('dns.ok:isp-dns');
    expect(b.text).toContain('198.51.100.20');
    const c = run(`router dns ${KISTE.providerDnsIp}`);
    expect(c.events).toContain('dns.fixed');
    expect(c.net!.dns).toBe('isp-dns');
    expect(c.text).toContain('NAMEN WERDEN ÜBERSETZT');
  });

  it('nslookup über old-dns: Zeitüberschreitung und Entdecken', () => {
    const r = run('nslookup kiste.example 198.51.100.53', { style: 'root' });
    expect(r.events).toContain('dns.timeout:old-dns');
    expect(r.net!.discovered).toContain('old-dns');
  });

  it('router dns: schon eingetragen, tot, unbekannt, außerhalb, Unsinn', () => {
    expect(run(`router dns ${KISTE.deadDnsIp}`).events.filter((e) => e.startsWith('dns.'))).toEqual([]);
    expect(run(`router dns ${KISTE.deadDnsIp}`).text).toMatch(/schon eingetragen/);
    expect(run('router dns 198.51.100.53')).toMatchObject({ failed: true, events: expect.arrayContaining(['dns.kept']) });
    const outside = run('router dns 1.1.1.1');
    expect(outside.events).toContain('net.outside');
    expect(outside.failed).toBeFalsy();
    expect(outside.net).toBeUndefined();
    const proto = run('router dns __proto__');
    expect(proto.net).toBeUndefined();
    expect(proto.text).toMatch(/keine Adresse/);
  });

  it('router dns vor Beat 5: „Brauchst du gerade noch nicht“, keine Änderung, kein Fehlversuch', () => {
    for (const arg of [KISTE.providerDnsIp, KISTE.deadDnsIp, '10.0.0.101', '']) {
      const r = run(`router dns ${arg}`.trim(), { flags: [] });
      expect(r.lines[0].key).toBe('notYet');
      expect(r.net).toBeUndefined();
      expect(r.failed).toBeFalsy();
      expect(r.events.filter((e) => e.startsWith('dns.'))).toEqual([]);
    }
  });

  it('router dns mit Gast-Adresse: Scope-Erklärung ohne Fehlversuch', () => {
    const r = run('router dns 10.0.0.101');
    expect(r.events).toContain('net.denied:g-mia');
    expect(r.failed).toBeFalsy();
  });

  it('nslookup für lokale Namen: nur der Router kennt sie; Gäste stehen nicht im Auftrag', () => {
    const fixedCtx = { net: fixed() };
    const local = run('nslookup kiste-pc', fixedCtx);
    expect(local.text).toMatch(/kennt nur der Router/);
    expect(local.text).not.toMatch(/10\.0\.0\.23/);
    expect(local.failed).toBeFalsy();
    const guest = run('nslookup handy-von-mia', fixedCtx);
    expect(guest.events).toContain('net.denied:g-mia');
    expect(guest.text).not.toMatch(/10\.0\.0\.101/);
  });

  it('nslookup example.com bleibt in der Übung', () => {
    expect(run('nslookup example.com').events).toContain('net.outside');
  });
});

describe('3.7 traceroute', () => {
  it('vor dem Fix nur per IP; per Name mit Verweis auf nslookup', () => {
    const byIp = run('traceroute 198.51.100.20');
    expect(byIp.events).toContain('trace.done:web');
    expect(byIp.lines.filter((l) => l.key === 'trace.hop')).toHaveLength(4);
    const byName = run('traceroute kiste.example');
    expect(byName.text).toMatch(/nslookup/);
    expect(byName.events).not.toContain('trace.done:web');
  });

  it('nach dem Fix per Name, vier feste Stationen', () => {
    const r = run('traceroute kiste.example', { net: fixed() });
    expect(r.events).toContain('trace.done:web');
    expect(r.text).toMatch(/1 {2}kiste-router[\s\S]*4 {2}kiste\.example \(198\.51\.100\.20\) {2}18 ms/);
  });
});

describe('3.8 gesperrte Werkzeuge und noch nicht freigeschaltete Befehle', () => {
  it.each(['nmap 10.0.0.66', 'nc 10.0.0.66 23', 'netcat', 'telnet 10.0.0.66', 'ssh 10.0.0.50', 'hydra', 'wireshark'])('%s: Erklärung, kein Vorschlag, kein Fehlversuch', (cmd) => {
    const r = run(cmd);
    expect(r.text).toMatch(/Echte Werkzeuge gibt es hier nicht/);
    expect(r.text).not.toMatch(/Meintest du/);
    expect(r.failed).toBeFalsy();
    expect(r.events[0]).toMatch(/^cmd\.blocked:/);
  });

  it('scan vor Beat 3 und traceroute vor Beat 6: „Brauchst du gerade noch nicht“', () => {
    const early = ALL.filter((c) => !['router', 'scan', 'nslookup', 'traceroute'].includes(c));
    expect(run('scan 10.0.0.66', { commands: early }).lines[0].key).toBe('notYet');
    expect(run('traceroute kiste.example', { commands: early }).lines[0].key).toBe('notYet');
  });

  it('ohne verbundenes Netz: Hinweis statt Ausgabe', () => {
    expect(run('ping 10.0.0.1', { net: null }).text).toMatch(/kein Netz/);
  });
});

describe('3.9 sanitizeTermLine', () => {
  const line = (key: string, params: Record<string, string>): TermLine => ({ kind: 'out', key, params });
  it('gültige Netz-Zeilen bleiben, manipulierte werden verworfen', () => {
    expect(sanitizeTermLine(line('scan.port', { host: 'kiste-pc', device: 'cam', port: '23', style: 'user' }))).not.toBeNull();
    expect(sanitizeTermLine(line('scan.port', { host: 'kiste-pc', device: '__proto__', port: '23', style: 'user' }))).toBeNull();
    expect(sanitizeTermLine(line('scan.port', { host: 'kiste-pc', device: 'cam', port: '24', style: 'user' }))).toBeNull();
    expect(sanitizeTermLine(line('scan.port', { host: 'ag-pc', device: 'cam', port: '23', style: 'user' }))).toBeNull();
    expect(sanitizeTermLine(line('dns.answer', { host: 'kiste-pc', server: 'constructor', device: 'web' }))).toBeNull();
    expect(sanitizeTermLine(line('router.wlan', { host: 'kiste-pc', n: '7' }))).toBeNull();
    expect(sanitizeTermLine(line('router.dnsKept', { ip: 'Hallo Welt' }))).toBeNull();
  });

  it('gespeicherte Zeilen enthalten nur IDs, keine Inhaltstexte', () => {
    const r = run(`scan ${KISTE.targetIp}`, { style: 'user' });
    const json = JSON.stringify(r.terminal.lines);
    expect(json).not.toMatch(/cam-werkstatt|Achtung|10\.0\.0\.66\b(?!")/);
    expect(json).toContain('"device":"cam"');
  });
});

describe('Vertrag NET_LINE_KEYS (Review Kann 6)', () => {
  it('jeder Netz-Zeilenschlüssel wird dargestellt', () => {
    for (const key of NET_LINE_KEYS) {
      expect(renderTermLine({ kind: 'out', key }), key).not.toBe(key);
    }
    expect(sanitizeTermLine({ kind: 'out', key: 'gibts.nicht' })).toBeNull();
  });
});

describe('3.10 keine Netzwerk-APIs in src/logic und src/ui (Mission 4: auch kein crypto.subtle)', () => {
  const FORBIDDEN = /\b(fetch|XMLHttpRequest|WebSocket|RTCPeerConnection|EventSource|sendBeacon)\s*\(|new\s+(XMLHttpRequest|WebSocket|RTCPeerConnection|EventSource)\b|\bcrypto\s*\.\s*subtle\b/;
  const sources = import.meta.glob<string>(['/src/logic/**/*.{ts,tsx}', '/src/ui/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}'], {
    query: '?raw',
    import: 'default',
    eager: true,
  });

  it('kein Fund im Quelltext', () => {
    const files = Object.entries(sources);
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter(([, text]) => FORBIDDEN.test(text)).map(([f]) => f)).toEqual([]);
  });

  it('der Test schlägt bei einem Fund an', () => {
    expect(FORBIDDEN.test("await fetch('https://example.com')")).toBe(true);
    expect(FORBIDDEN.test('new WebSocket(url)')).toBe(true);
    expect(FORBIDDEN.test('navigator.sendBeacon(u)')).toBe(true);
    expect(FORBIDDEN.test('await crypto.subtle.digest("SHA-256", data)')).toBe(true);
    expect(FORBIDDEN.test('window.crypto.subtle')).toBe(true);
  });
});

describe('Meldungen empfehlen nur freie Befehle', () => {
  it.each(['ping gibtsnicht', 'ping 10.0.0.99'])('%s: „router geraete“ erst, wenn router frei ist', (raw) => {
    const free = run(raw).text;
    const locked = run(raw, { commands: ['help', 'ping'] }).text;
    expect(free).toContain('router geraete');
    expect(locked).not.toContain('router');
    expect(locked).toMatch(/gibt es hier nicht|Kein Gerät/);
  });
});
