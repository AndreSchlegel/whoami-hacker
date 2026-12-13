import { describe, expect, it } from 'vitest';
import { REPORTS } from '../content/de/reports';
import { BEATS } from '../content/de/story';
import { reportFormActive, sentReportMail } from './report';
import { playAll, beatOf } from '../test/story';

describe('10.5 sentReportMail (reine Funktion)', () => {
  it('Abschnitte mit Labels nur der gewählten Optionen, Gruß mit Name, kein Freitext', () => {
    const m = sentReportMail(REPORTS.ag, ['prozess', 'ordner', 'gratis'], 'Nova-Fuchs', 'admin');
    expect(m.to).toMatch(/Frau Demir/);
    expect(m.subject).toBe('Bericht zum AG-Laptop');
    expect(m.greeting).toBe('Hallo Frau Demir,');
    expect(m.sections.map((s) => s.items.length)).toEqual([2, 1]);
    expect(m.sections[0].items.join(' ')).toMatch(/Getarnter Prozess/);
    expect(m.closing).toBe('Viele Grüße\nNova-Fuchs');
    // Unbekannte Options-IDs (Freitext) erscheinen nicht.
    const evil = sentReportMail(REPORTS.ag, ['<b>hallo</b>'], 'Nova-Fuchs', 'admin');
    expect(evil.sections).toEqual([]);
    expect(JSON.stringify(evil)).not.toContain('hallo');
  });

  it('jeder Bericht hat Empfänger:in, Betreff (≤ 6 Wörter) und Anrede', () => {
    for (const def of Object.values(REPORTS)) {
      const m = sentReportMail(def, [], 'x', 'user');
      expect(m.to, def.id).toBeTruthy();
      expect(m.subject.split(/\s+/).length, def.id).toBeLessThanOrEqual(6);
      expect(m.greeting, def.id).toMatch(/,$/);
    }
  });
});

describe('10.4 aktives Formular', () => {
  it('vor m10-report keins; danach jeweils der Bericht der laufenden Mission; Mission 1 bis zum Beginn von Mission 2', () => {
    const states = playAll();
    const seen = new Map<string, string | null>();
    for (const s of states) seen.set(beatOf(s)!, reportFormActive(s)?.id ?? null);
    const idx = (id: string) => BEATS.findIndex((b) => b.id === id);
    for (const s of states) {
      if (s.beat < idx('m10-report')) expect(reportFormActive(s), beatOf(s)).toBeNull();
    }
    expect(seen.get('m10-report')).toBe('mika');
    expect(seen.get('m2-bericht')).toBe('ag');
    expect(seen.get('m3-bericht')).toBe('kiste');
    expect(seen.get('m4-bericht')).toBe('botschaften');
    expect(seen.get('m2-post')).toBeNull();
    expect(seen.get('m3-post')).toBeNull();
  });
});
