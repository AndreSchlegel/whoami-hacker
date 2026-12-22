import { describe, expect, expectTypeOf, it } from 'vitest';
import { M6, wahlEvent } from '../content/de/planino';
import type { PruefstandAction } from './pruefstand';
import {
  CRYPTO_EVENTS,
  CRYPTO_FAIL_EVENTS,
  CRYPTO_LINE_KEYS,
  isCryptoFailEvent,
  type CryptoState,
  type InboxMailDef,
  type MailboxDef,
  TERMINAL_EVENTS,
  type AppId,
  type Effect,
  type FsNode,
  type GameState,
  type ProcessDef,
  type RemoteState,
  type ReportDef,
  NET_EVENTS,
  NET_FAIL_EVENTS,
  NET_LINE_KEYS,
  type DeviceDef,
  type HostDef,
  type HostId,
  type MissionId,
  type NetDef,
  type NetState,
  type PageId,
  type PortDef,
  type Speaker,
} from './types';

/** Verträge von Mission 2 (Tasks 1.1/1.2): Beispielobjekte müssen sich gegen die Typen kompilieren lassen. */
describe('Verträge Mission 2', () => {
  it('Effekte mit Bedingung, Flag, Verbindung, Zustimmung, Bericht, Abschluss-Rang und Absender:in', () => {
    const effects: Effect[] = [
      { type: 'message', conv: 'nyx', textId: 'nyx.ende', from: 'raptor', if: { flag: 'report.group' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.ende', if: [{ flag: 'report.sent' }, { flag: 'report.group', not: true }] },
      { type: 'flag', flag: 'grenze.done' },
      { type: 'shareAccess', id: 'm2-ag-pc' },
      { type: 'revokeAccess', id: 'm2-ag-pc' },
      { type: 'flag', flag: 'm2.angemeldet', if: { session: 'ag-pc' } },
      { type: 'grant', path: '/home/lena/privat/skingen-kopie' },
      { type: 'report', id: 'ag' },
      { type: 'rank', rank: 2, final: true },
    ];
    expect(effects).toHaveLength(9);
    expectTypeOf<'dateien'>().toMatchTypeOf<AppId>();
  });

  it('Spielstand trägt den verbundenen Rechner', () => {
    const remote: RemoteState = { host: 'ag-pc', cwd: '/home/ag', killed: [], granted: [] };
    expectTypeOf<GameState['remote']>().toEqualTypeOf<RemoteState | null>();
    expect(remote.cwd).toBe('/home/ag');
  });

  it('Inhaltsschemata: Dateibaum, Prozess, Bericht', () => {
    const tree: FsNode = {
      name: '',
      children: [{ name: 'home', children: [{ name: 'a.txt', lines: [{ text: 'x', marks: [{ clue: 'c', mark: 'x' }] }] }, { name: 'privat', locked: true, children: [] }] }],
    };
    const proc: ProcessDef = { id: 'skingen', pid: 3170, name: 'systemhelper', cpu: 87, path: '/home/ag/.skingen', minStyle: 'user', kind: 'target' };
    const report: ReportDef = {
      id: 'ag',
      mission: 'm2',
      recipient: null,
      sections: [{ id: 'f', legend: 'bericht.legend.findings', multiple: true, options: [{ id: 'a', label: 'bericht.finding.weak', kind: 'required' }] }],
      sentEvent: 'report.sent:ag',
      missing: 'bericht.fail.missing',
      done: 'bericht.done',
      checkEvent: 'check.closed:ag',
    };
    expect([tree.name, proc.kind, report.id]).toEqual(['', 'target', 'ag']);
  });

  it('Ereignisnamen nach design.md A5', () => {
    expect(TERMINAL_EVENTS.command('ls')).toBe('terminal:ls');
    expect(TERMINAL_EVENTS.lsAll).toBe('terminal:ls-a');
    expect(TERMINAL_EVENTS.fileRead('/home/ag/x.txt')).toBe('file.read:/home/ag/x.txt');
    expect(TERMINAL_EVENTS.denied('/home/lena/privat')).toBe('fs.denied:/home/lena/privat');
    expect(TERMINAL_EVENTS.blocked('rm')).toBe('cmd.blocked:rm');
    expect(TERMINAL_EVENTS.killed('skingen')).toBe('process.killed:skingen');
    expect(TERMINAL_EVENTS.kept('desktop')).toBe('process.kept:desktop');
    expect(TERMINAL_EVENTS.grepMatch('/home/ag/a.txt', 23)).toBe('grep.match:/home/ag/a.txt:23');
    expect(TERMINAL_EVENTS.pathUnknown).toBe('path.unknown');
  });
});

/** Verträge von Mission 3 (Tasks 1.1/1.2): Netz-Schemata, Ereignisse und Zeilenschlüssel. */
describe('Verträge Mission 3', () => {
  it('Werte und Spielstand: kiste-pc, pixel, netzkarte, kiste-home, m3, net', () => {
    expectTypeOf<'kiste-pc'>().toMatchTypeOf<HostId>();
    expectTypeOf<'pixel'>().toMatchTypeOf<Speaker>();
    expectTypeOf<'netzkarte'>().toMatchTypeOf<AppId>();
    expectTypeOf<'kiste-home'>().toMatchTypeOf<PageId>();
    expectTypeOf<'m3'>().toMatchTypeOf<MissionId>();
    expectTypeOf<GameState['net']>().toEqualTypeOf<NetState | null>();
    const net: NetState = { discovered: ['self'], scanned: [], flagged: [], dns: 'alt-dns' };
    expect(net.discovered).toEqual(['self']);
  });

  it('Inhaltsschemata: Port, Gerät, Netz', () => {
    const port: PortDef = { port: 23, service: 'telnet', meaning: 'port.23', risky: true };
    const device: DeviceDef = { id: 'cam', name: 'cam', ip: '10.0.0.66', kind: 'treff', minStyle: 'user', ports: [port], target: true, ms: 4, parent: 'router', pos: { x: 1, y: 2 } };
    const def: NetDef = {
      cidr: '10.0.0.0/24',
      devices: [device],
      routerId: 'router',
      selfId: 'self',
      dnsServers: { 'alt-dns': { works: false } },
      initialDns: 'alt-dns',
      providerDns: 'isp-dns',
      providerDnsStyles: ['user'],
      wlans: ['Kiste-WLAN'],
      webId: 'web',
    };
    const host: Pick<HostDef, 'net'> = { net: def };
    expect(host.net?.devices[0].ports[0].port).toBe(23);
  });

  it('Ereignisnamen und Zeilenschlüssel', () => {
    expect(NET_EVENTS.pingOk('router')).toBe('ping.ok:router');
    expect(NET_EVENTS.mapFlagged('cam')).toBe('map.flagged:cam');
    expect(NET_EVENTS.dnsFixed).toBe('dns.fixed');
    expect(NET_FAIL_EVENTS).toEqual(expect.arrayContaining(['net.unknown', 'dns.kept']));
    expect(NET_LINE_KEYS).toEqual(expect.arrayContaining(['ipconfig.head', 'scan.port', 'dns.timeout', 'trace.hop', 'net.hack']));
    expect(new Set(NET_LINE_KEYS).size).toBe(NET_LINE_KEYS.length);
  });
});

describe('Verträge Mission 4', () => {
  it('Werte, Typen und Effekt clue', () => {
    expectTypeOf<'kryptolabor'>().toMatchTypeOf<AppId>();
    expectTypeOf<'kiwi'>().toMatchTypeOf<Speaker>();
    expectTypeOf<'m4'>().toMatchTypeOf<MissionId>();
    const crypto: CryptoState = { verified: ['backup'], decrypted: [], marked: ['speicher'] };
    const state: Pick<GameState, 'crypto'> = { crypto };
    expect(state.crypto?.verified).toEqual(['backup']);
    const node: FsNode = { name: 'a.kiste', flag: 'm4.uebergabe', lines: [], blob: { checksum: '0000-0000', encrypted: { contents: ['x'] } } };
    expect(node.blob?.encrypted?.contents).toHaveLength(1);
    const e: Effect = { type: 'clue', id: 'schluessel' };
    expect(e.type).toBe('clue');
  });

  it('Inhaltsschemata: Postfach und Mail', () => {
    const mail: InboxMailDef = {
      id: 'x',
      fromName: 'X',
      fromAddress: 'x@x.example',
      subject: 'S',
      body: 'B',
      link: { text: 'a.example', target: 'b.test' },
      attachment: 'a.kiste',
      phishing: true,
      minStyle: 'user',
      signs: ['absender', 'link'],
    };
    const box: MailboxDef = { id: 'k', address: 'info@k.example', flag: 'f', mails: [mail] };
    expect(box.mails[0].link?.target).toBe('b.test');
  });

  it('Ereignisnamen, Fehlversuche und Zeilenschlüssel', () => {
    expect(CRYPTO_EVENTS.caesarRead('notiz')).toBe('caesar.read:notiz');
    expect(CRYPTO_EVENTS.hashMatch('backup')).toBe('hash.match:backup');
    expect(CRYPTO_EVENTS.decryptOk('backup')).toBe('decrypt.ok:backup');
    expect(CRYPTO_EVENTS.phishDone).toBe('phish.done');
    expect(isCryptoFailEvent('decrypt.wrong')).toBe(true);
    expect(isCryptoFailEvent('mail.kept:rechnung')).toBe(true);
    for (const e of ['caesar.try:notiz', 'hash.diff:backup', 'hash.other', 'decrypt.unverified:backup', 'mail.blocked', 'crypto.invalid', 'cmd.blocked:john']) {
      expect(isCryptoFailEvent(e)).toBe(false);
    }
    expect(CRYPTO_FAIL_EVENTS).toEqual(['decrypt.wrong', 'mail.kept:']);
    expect(new Set(CRYPTO_LINE_KEYS).size).toBe(CRYPTO_LINE_KEYS.length);
    expect(CRYPTO_LINE_KEYS).toEqual(expect.arrayContaining(['caesar.line', 'hash.match', 'decrypt.ok', 'crypto.hack']));
  });
});

describe('Verträge Mission 6', () => {
  it('Werte und Aktionen des Prüfstands', () => {
    expectTypeOf<'pruefstand'>().toMatchTypeOf<AppId>();
    expectTypeOf<'test-handy'>().toMatchTypeOf<HostId>();
    expectTypeOf<'m6'>().toMatchTypeOf<MissionId>();
    const actions: PruefstandAction[] = [
      { type: 'pruefPlace', task: 'm6-profil', slot: 'wohnort1', card: 'z07' },
      { type: 'pruefCheck', task: 'm6-geldweg', now: 1 },
      { type: 'probelauf', now: 1 },
      { type: 'pruefWahl', app: 'offenplan', now: 1 },
    ];
    expect(actions).toHaveLength(4);
  });

  it('Ereignisnamen nach design.md D14', () => {
    expect([M6.ort, M6.profil, M6.irrtum, M6.herkunft, M6.geldweg, M6.probelauf, M6.abfluss, M6.bogen, wahlEvent('planino'), M6.abgemeldet]).toEqual([
      'choice:m6-ort-glanzwerbung', 'm6.profil.ok', 'm6.irrtum.ok', 'm6.herkunft.ok', 'm6.geldweg.ok', 'm6.probelauf', 'm6.abfluss.ok', 'm6.bogen.ok', 'choice:m6-wahl-planino', 'm6.abgemeldet',
    ]);
  });
});
