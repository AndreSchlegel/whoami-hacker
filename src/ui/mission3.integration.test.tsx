import { act as rtlAct, render, screen, within } from '@testing-library/react';
import { PasswortManagerApp } from './apps/PasswortManager';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import { exportCode, restoreState, serialize } from '../engine/persistence';
import { decodeCode } from '../logic/saveCodec';
import { KISTE, KISTE_DEVICES } from '../content/de/kiste';
import { SAVE_V7_FRAGEN, SAVE_V7_MELDEN, SAVE_V7_TRICK } from '../engine/fixtures/saveV7';
import type { ChoiceId, GameState, Style } from '../engine/types';
import { M3_STEPS, beat3, choose3, directM3, flag3, m3Reducer, term3, type Grenze3 } from '../test/m3';
import { NetzkarteApp } from './apps/Netzkarte';

const NOW = 1_000;
const close = (s: GameState) => m3Reducer(s, { type: 'closeOverlay', now: NOW });
const setStyle = (s: GameState, style: Style) => m3Reducer(s, { type: 'setSettings', settings: { style }, now: 1 });
const GUEST_NAMES = KISTE_DEVICES.filter((d) => d.kind === 'guest').map((d) => d.name);

describe('6.1 Durchspiel Mission 3 je Stil ab dem v7-Stand vom Ende von Mission 2', () => {
  const OTHER: Record<Style, Style> = { user: 'admin', admin: 'root', root: 'user' };
  const CASES: Array<[Style, Grenze3, unknown, string]> = [
    ['user', 'a+b', SAVE_V7_TRICK, 'nyx.m3.memory.trick'],
    ['admin', 'b', SAVE_V7_FRAGEN, 'nyx.m3.memory.fragen'],
    ['root', 'c', SAVE_V7_MELDEN, 'nyx.m3.memory.melden'],
    ['admin', 'a+c', SAVE_V7_FRAGEN, 'nyx.m3.memory.fragen'],
  ];

  it.each(CASES)('Stil %s, Grenz-Weg %s: Stilwechsel im Port-Rätsel, Neuladen nach dem DNS-Fix, Ende auf Flare', (style, way, save, memory) => {
    let s = restoreState(save, NOW);
    expect(s.overlay).toBe('mission-2-end');
    s = setStyle(close(s), style);
    expect(beat3(s)).toBe('m3-post');
    s = M3_STEPS.accept(s);
    expect(s.remote?.host).toBe('kiste-pc');
    expect(s.messages.filter((m) => m.textId.startsWith('nyx.m3.memory')).map((m) => m.textId)).toEqual([memory]);
    s = M3_STEPS.where(s);
    expect(beat3(s)).toBe('m3-geraete');
    s = term3(s, 'router geraete');
    // Stilwechsel mitten im Port-Rätsel: IDs bleiben, die Kamera lässt sich weiter scannen und markieren.
    s = setStyle(s, OTHER[style]);
    s = flag3(term3(s, `scan ${KISTE.targetIp}`), KISTE.target);
    expect(beat3(s)).toBe('m3-grenze');
    s = setStyle(s, style);
    s = M3_STEPS.grenze(s, way);
    expect(beat3(s)).toBe('m3-dns');
    s = M3_STEPS.dns(s);
    expect(s.flags).toContain('dns.fixed');
    // Neuladen nach dem DNS-Fix: Netz, Verbindung und Fortschritt bleiben.
    s = restoreState(serialize(s), NOW);
    expect(s.net?.dns).toBe('isp-dns');
    expect(beat3(s)).toBe('m3-bericht');
    s = M3_STEPS.logout(M3_STEPS.check(M3_STEPS.report(s)));
    expect(s.rank).toBe(3);
    expect(s.overlay).toBe('mission-3-end');
    expect(beat3(s)).toBe('m3-flare');
  });
});

describe('6.2 Direkteinstieg Mission 3', () => {
  it('Stil admin bis m3-flare, ohne Erinnerungszeile', () => {
    let s = directM3({ style: 'admin' });
    expect(s.rank).toBe(2);
    expect(s.flags).toEqual(['start.direct', 'start.direct:m3', 'pwmanager.setup']);
    s = M3_STEPS.accept(s);
    expect(s.messages.some((m) => m.textId.startsWith('nyx.m3.memory'))).toBe(false);
    s = M3_STEPS.dns(M3_STEPS.grenze(M3_STEPS.ports(M3_STEPS.where(s)), 'b'));
    s = M3_STEPS.logout(M3_STEPS.check(M3_STEPS.report(s)));
    expect(beat3(s)).toBe('m3-flare');
    expect(s.overlay).toBe('mission-3-end');
  });
});

/** Teststeuerung: Spielzustand lesen und Aktionen außerhalb der Karte auslösen (Mail, Chat, Bericht). */
let api: ReturnType<typeof useGame> | null = null;
function Ctl() {
  api = useGame();
  return null;
}

describe('6.3 Spielarten ohne Terminal bzw. ohne Karte', () => {
  it('Stil user nur mit der Karte, ohne getippte Befehle', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={M3_STEPS.accept(directM3({ style: 'user', effects: false }))}>
        <NetzkarteApp />
        <PasswortManagerApp />
        <Ctl />
      </GameProvider>,
    );
    const state = () => api!.state;
    const node = (name: RegExp) => screen.getByRole('button', { name });
    const action = async (device: RegExp, label: string) => {
      if (!screen.queryByRole('region', { name: new RegExp(`Details zu ${device.source.replace('^', '')}`) })) await user.click(node(device));
      await user.click(within(screen.getByRole('region', { name: /^Details zu/ })).getByRole('button', { name: label }));
    };
    await action(/^kiste-pc/, 'Adresse anzeigen');
    await action(/^kiste-router/, 'Anpingen');
    expect(beat3(state())).toBe('m3-geraete');
    await action(/^kiste-router/, 'Geräteliste');
    await user.click(node(/^cam-werkstatt/));
    await action(/^cam-werkstatt/, 'Scannen');
    await action(/^cam-werkstatt/, 'Als auffällig markieren');
    expect(beat3(state())).toBe('m3-grenze');
    const msg = [...state().messages].reverse().find((m) => m.choices?.includes('m3-grenze-aushang' as ChoiceId))!;
    await rtlAct(async () => api!.act({ type: 'choose', messageId: msg.id, choiceId: 'm3-grenze-aushang' as ChoiceId }));
    expect(beat3(state())).toBe('m3-dns');
    await user.click(node(/^kiste-router/));
    await action(/^kiste-router/, 'Einstellungen');
    expect(screen.getByRole('region', { name: 'Ausgabe' })).toHaveTextContent('DNS des Anbieters: 192.0.2.53');
    await user.type(screen.getByLabelText('Adresse des DNS-Servers'), KISTE.providerDnsIp);
    await user.click(screen.getByRole('button', { name: 'DNS ändern' }));
    expect(beat3(state())).toBe('m3-bericht');
    await rtlAct(async () => {
      api!.emit('report.sent:kiste');
      api!.emit('check.closed:kiste');
    });
    // Abmelden im Passwort-Manager (remote-login), ebenfalls ohne getippten Befehl.
    await user.click(screen.getByRole('button', { name: 'Abmelden' }));
    expect(beat3(state())).toBe('m3-flare');
    expect(state().overlay).toBe('mission-3-end');
    // Alle Befehle kamen aus der Karte bzw. aus der Anmeldung.
    expect(state().terminal.history).toEqual(['verbinde kiste-pc', 'ipconfig', 'ping 10.0.0.1', 'router geraete', 'scan 10.0.0.66', 'router', 'router dns 192.0.2.53', 'trennen']);
  });

  it('Stil root nur mit getippten Befehlen, die Karte nur zum Markieren', () => {
    let s = M3_STEPS.accept(directM3({ style: 'root' }));
    for (const cmd of ['ipconfig', 'ping kiste-router', 'router geraete', 'scan 10.0.0.66']) s = term3(s, cmd);
    s = flag3(s, 'cam');
    s = choose3(s, 'm3-grenze-melden');
    for (const cmd of ['router', 'nslookup kiste.example', 'nslookup kiste.example 198.51.100.53', 'nslookup kiste.example 192.0.2.53', 'router dns 192.0.2.53', 'traceroute kiste.example']) {
      s = term3(s, cmd);
    }
    expect(s.flags).toContain('challenge.weg');
    s = M3_STEPS.logout(M3_STEPS.check(M3_STEPS.report(s)));
    expect(beat3(s)).toBe('m3-flare');
  });
});

describe('6.4 Netzwerk- und Speicherprüfung', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keine Netzwerkanfragen, auch nicht bei ping 8.8.8.8 und nslookup example.com', async () => {
    const spies = { fetch: vi.fn(), XMLHttpRequest: vi.fn(), WebSocket: vi.fn(), EventSource: vi.fn() };
    for (const [k, v] of Object.entries(spies)) vi.stubGlobal(k, v);
    let s = M3_STEPS.accept(directM3());
    for (const cmd of ['ping 8.8.8.8', 'nslookup example.com', 'traceroute 1.1.1.1', 'ping kiste.example', 'scan 203.0.113.5']) s = term3(s, cmd);
    s = M3_STEPS.logout(M3_STEPS.check(M3_STEPS.report(M3_STEPS.dns(M3_STEPS.grenze(M3_STEPS.ports(M3_STEPS.where(s)), 'c')))));
    await exportCode(s);
    for (const spy of Object.values(spies)) expect(spy).not.toHaveBeenCalled();
  });

  it('der Export-Code enthält keine Terminal-Eingaben, keine Check-Antworten und keine Gäste-Namen', async () => {
    let s = M3_STEPS.accept(directM3({ style: 'root' }));
    s = term3(term3(term3(M3_STEPS.where(s), 'router geraete'), 'ping 10.0.0.101'), 'scan Handy-von-Mia');
    s = M3_STEPS.logout(M3_STEPS.check(M3_STEPS.report(M3_STEPS.dns(M3_STEPS.grenze(M3_STEPS.ports(s), 'c')))));
    const json = JSON.stringify(await decodeCode(await exportCode(s)));
    for (const g of GUEST_NAMES) expect(json).not.toContain(g);
    expect(json).toContain('g-mia');
    for (const input of ['router geraete', 'scan 10.0.0.66', 'router dns 192.0.2.53', 'nslookup kiste.example']) expect(json).not.toContain(input);
    expect(json).not.toMatch(/nichts gescannt|check\.kiste\.seen/);
  });
});
