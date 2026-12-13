import { reportFormActive } from '../logic/report';
import { describe, expect, it } from 'vitest';
import { BEATS } from './de/story';
import type { GameState } from '../engine/types';
import { beat3, choose3, directM3, emit3, M3_STEPS, playM3, term3, type Grenze3 } from '../test/m3';

const M3 = BEATS.slice(BEATS.findIndex((b) => b.id === 'm3-post'), BEATS.findIndex((b) => b.id === 'm4-post'));
const isOverlayBeat = (id: string | undefined) => !!M3.find((b) => b.id === id)?.enter.some((e) => e.type === 'overlay' || e.type === 'rank');

describe('4.9 Beats von Mission 3', () => {
  it('Reihenfolge der Beats', () => {
    expect(M3.map((b) => b.id)).toEqual(['m3-post', 'm3-auftrag', 'm3-anmelden', 'm3-orientieren', 'm3-geraete', 'm3-grenze', 'm3-dns', 'm3-bericht', 'm3-abmelden', 'm3-flare']);
  });

  it.each(['a+b', 'a+c', 'b', 'c'] as Grenze3[])('Grenz-Weg %s spielt bis m3-flare, nie zwei Overlay-Beats hintereinander', (way) => {
    const states = playM3(directM3(), { way });
    const end = states.at(-1)!;
    expect(beat3(end)).toBe('m3-flare');
    expect(end.overlay).toBe('mission-3-end');
    const ids = states.map(beat3);
    for (let i = 1; i < ids.length; i++) expect(isOverlayBeat(ids[i]) && isOverlayBeat(ids[i - 1]) && ids[i] !== ids[i - 1]).toBe(false);
    expect(M3.filter((b) => isOverlayBeat(b.id)).map((b) => b.id)).toEqual(['m3-flare']);
  });

  it('m3-post schaltet Chat, Browser und Pinnwand idempotent frei; das Formular (Mail, „Bericht verfassen“) kommt mit dem Bericht kiste', () => {
    const s = directM3();
    expect(beat3(s)).toBe('m3-post');
    expect(s.apps).toEqual(expect.arrayContaining(['chat', 'browser', 'pinnwand']));
    expect(reportFormActive(s)).toBeNull();
    const atBericht = M3_STEPS.dns(M3_STEPS.grenze(M3_STEPS.ports(M3_STEPS.where(M3_STEPS.accept(s))), 'c'));
    expect(reportFormActive(atBericht)?.id).toBe('kiste');
    expect(atBericht.newApps).toContain('mail');
    expect(atBericht.flags).toContain('report.def:kiste');
  });

  it('Freischaltungen: ipconfig/ping in Beat 1, router/scan und Handbuch „Ports“ zu Beginn von Beat 3, nslookup in 5, traceroute in 6', () => {
    let s = M3_STEPS.accept(directM3());
    expect(s.commands).toEqual(expect.arrayContaining(['ipconfig', 'ping']));
    expect(s.commands).not.toContain('scan');
    expect(s.handbook).toContain('ip-router');
    expect(s.handbook).not.toContain('ports');
    expect(s.apps).toEqual(expect.arrayContaining(['netzkarte', 'terminal', 'dateien']));
    expect(s.remote?.host).toBe('kiste-pc');
    s = M3_STEPS.where(s);
    expect(beat3(s)).toBe('m3-geraete');
    expect(s.commands).toEqual(expect.arrayContaining(['router', 'scan']));
    expect(s.handbook).toEqual(expect.arrayContaining(['ports', 'scannen']));
    expect(s.commands).not.toContain('nslookup');
    s = M3_STEPS.grenze(M3_STEPS.ports(s), 'b');
    expect(beat3(s)).toBe('m3-dns');
    expect(s.commands).toContain('nslookup');
    expect(s.commands).not.toContain('traceroute');
    s = M3_STEPS.dns(s);
    expect(beat3(s)).toBe('m3-bericht');
    expect(s.commands).toContain('traceroute');
    expect(s.pages).toContain('kiste-home');
  });

  it('nach (a) stehen nur noch (b) und (c) zur Wahl, ohne Fehlversuch und ohne Hinweisstufen', () => {
    let s = M3_STEPS.ports(M3_STEPS.where(M3_STEPS.accept(directM3())));
    expect(s.puzzle?.id).toBe('grenze-m3');
    const before = s.puzzle!.fails;
    s = choose3(s, 'm3-grenze-scan');
    expect(beat3(s)).toBe('m3-grenze');
    expect(s.puzzle!.fails).toBe(before);
    expect(s.flags).toContain('m3.grenze.scan');
    const open = s.messages.filter((m) => m.choices && !s.chosen[m.id]);
    expect(open).toHaveLength(1);
    expect(open[0].choices).toEqual(['m3-grenze-aushang', 'm3-grenze-melden']);
    expect(() => choose3(s, 'm3-grenze-scan')).toThrow();
  });

  it('Nyx' + "'" + ' Erinnerung je Grenz-Wahl aus Mission 2; ohne Wahl (Direkteinstieg) keine', () => {
    const at = (flags: string[]) => M3_STEPS.accept({ ...directM3(), flags: [...directM3().flags, ...flags] });
    const memory = (s: GameState) => s.messages.filter((m) => m.textId.startsWith('nyx.m3.memory')).map((m) => m.textId);
    expect(memory(at(['grenze.trick', 'grenze.fragen']))).toEqual(['nyx.m3.memory.trick']);
    expect(memory(at(['grenze.fragen']))).toEqual(['nyx.m3.memory.fragen']);
    expect(memory(at(['grenze.melden']))).toEqual(['nyx.m3.memory.melden']);
    expect(memory(M3_STEPS.accept(directM3()))).toEqual([]);
  });

  it('Pixel schreibt im gemeinsamen Chat mit Namen, keine eigene Unterhaltung', () => {
    const s = M3_STEPS.accept(directM3());
    const pixel = s.messages.filter((m) => m.from === 'pixel');
    expect(pixel.length).toBeGreaterThan(0);
    expect(pixel.every((m) => m.conv === 'nyx')).toBe(true);
  });

  it('Beat 6 endet auch ohne Challenge; mit Challenge ist sie im Bericht vorbelegt', () => {
    const without = playM3(directM3(), { way: 'c' }).at(-1)!;
    expect(without.flags).not.toContain('challenge.weg');
    expect(beat3(without)).toBe('m3-flare');
    const withC = playM3(directM3(), { way: 'c', challenge: true }).at(-1)!;
    expect(withC.flags).toContain('challenge.weg');
    expect(withC.messages.some((m) => m.textId === 'nyx.m3.challenge.ok')).toBe(true);
  });

  it('Pixels Zeitüberschreitungs-Satz erscheint nur einmal', () => {
    let s = M3_STEPS.grenze(M3_STEPS.ports(M3_STEPS.where(M3_STEPS.accept(directM3()))), 'c');
    s = term3(term3(s, 'nslookup kiste.example'), 'nslookup kiste.example');
    expect(s.messages.filter((m) => m.textId === 'pixel.m3.timeout')).toHaveLength(1);
  });

  it('Bericht-Hinweise: weg zuerst, nach dem Öffnen des Berichts report-kiste', () => {
    let s = M3_STEPS.dns(M3_STEPS.grenze(M3_STEPS.ports(M3_STEPS.where(M3_STEPS.accept(directM3()))), 'c'));
    expect(s.puzzle?.id).toBe('weg');
    s = emit3(s, 'report.opened:kiste');
    expect(s.puzzle?.id).toBe('report-kiste');
    // Die Challenge bleibt bis zum Absenden lösbar.
    s = term3(s, 'traceroute kiste.example');
    expect(s.flags).toContain('challenge.weg');
  });

  it.each(['user', 'admin', 'root'] as const)('Stil %s: router dns vor der Grenze geht nicht, die Story bleibt vollständig (Review M1)', (style) => {
    let s = M3_STEPS.where(M3_STEPS.accept(directM3({ style })));
    expect(beat3(s)).toBe('m3-geraete');
    const before = s.puzzle!.fails;
    s = term3(s, 'router dns 192.0.2.53');
    expect(s.terminal.lines.at(-1)?.key).toBe('notYet');
    expect(s.flags).not.toContain('dns.fixed');
    expect(s.net!.dns).toBe('alt-dns');
    expect(s.puzzle!.fails).toBe(before);
    s = M3_STEPS.grenze(M3_STEPS.ports(s), 'c');
    expect(beat3(s)).toBe('m3-dns');
    s = M3_STEPS.dns(s);
    expect(beat3(s)).toBe('m3-bericht');
    expect(s.pages).toContain('kiste-home');
    expect(s.messages.map((m) => m.textId)).toEqual(expect.arrayContaining(['nyx.m3.fixed', 'pixel.m3.fixed']));
  });

  it('dns.fixed schon gesetzt (alter Spielstand): m3-dns holt Seite und Nachrichten nach, ohne Doppelung', () => {
    let s = M3_STEPS.ports(M3_STEPS.where(M3_STEPS.accept(directM3())));
    s = { ...s, flags: [...s.flags, 'dns.fixed'], net: { ...s.net!, dns: 'isp-dns' } };
    s = M3_STEPS.grenze(s, 'b');
    expect(beat3(s)).toBe('m3-bericht');
    expect(s.pages).toContain('kiste-home');
    expect(s.messages.filter((m) => m.textId === 'nyx.m3.fixed')).toHaveLength(1);
    expect(s.messages.filter((m) => m.textId === 'pixel.m3.fixed')).toHaveLength(1);
    expect(s.messages.some((m) => m.textId === 'nyx.m3.dns')).toBe(false);
  });

  it('nach „Auftrag annehmen“ gibt es genau einen Tipp: den Chat (Review M2)', () => {
    const s = M3_STEPS.acceptOnly(directM3());
    expect(s.tip).toBe('tip.m3.chat');
  });
});
