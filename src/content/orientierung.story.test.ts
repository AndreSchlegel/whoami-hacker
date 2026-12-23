/** Orientierung und Hinweise: Fokus-App, Vorrang-Regel und Tipps über die ganze Story (Story-Treiber). */
import { hasApp } from '../logic/device';
import { BEATS } from './de/story';
import { beatFocus, glowTarget, phoneGlowTarget, stepValue } from '../logic/orientation';
import { playAll, beatOf } from '../test/story';
import { readAllBut } from '../test/states';
import { createReducer, DEFAULT_SETTINGS, initialState } from '../engine/reducer';
import { REPORTS } from './de/reports';
import { MAILS } from './de/mails';
import { TEXTS } from './de/texts';
import { resolveText } from '../logic/text';
import { reportFormActive } from '../logic/report';
import { reachableTexts } from '../logic/missionStart';
import { currentMission } from '../logic/orientation';
import { beatOfMessage, messageMeta, timeLabel } from '../logic/chatTimeline';
import { MISSIONS } from './de/missions';
import { CLUES } from './de/clues';
import { AGPC_ROOT } from './de/agpc';
import { FLAG_CLUE, KISTE_ROOT, SHARED_NET_CLUE } from './de/kiste';
import { CRYPTO_FILES } from './de/uebergabe';
import type { FsNode } from '../engine/types';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

const PAGES_SOURCE: string = readFileSync('src/ui/apps/pages.tsx', 'utf8');
import { TIP_SELECTORS, TIP_TARGET, tipTarget } from './de/tips';
import type { AppId, Beat, GameState, Stepped } from '../engine/types';

const reducer = createReducer(BEATS);
const ALL = playAll();
const byBeat = (id: string) => ALL.find((s) => beatOf(s) === id)!;
const allRead = (s: GameState): GameState => ({ ...readAllBut(s), readMails: [...s.mails] });

describe('3.1 Beat-Feld focus', () => {
  it('erster passender Eintrag gilt', () => {
    const v: Stepped<'app', AppId> = [{ app: 'terminal', if: { flag: 'x' } }, { app: 'chat' }];
    expect(stepValue(v, 'app', [])).toBe('chat');
    expect(stepValue(v, 'app', ['x'])).toBe('terminal');
    expect(stepValue<'app', AppId>('mail', 'app', [])).toBe('mail');
    expect(stepValue<'app', AppId>(undefined, 'app', [])).toBeUndefined();
    expect(stepValue<'app', AppId>([{ app: 'chat', if: { flag: 'y' } }], 'app', [])).toBeUndefined();
  });

  it('m2-grenze wechselt nach „fragen“ ins Terminal, m4-schluessel nach „Telefon“ ins Kryptolabor', () => {
    const grenze = BEATS.find((b) => b.id === 'm2-grenze');
    expect(beatFocus(grenze, [])).toBe('chat');
    expect(beatFocus(grenze, ['grenze.fragen'])).toBe('terminal');
    const key = BEATS.find((b) => b.id === 'm4-schluessel');
    expect(beatFocus(key, [])).toBe('chat');
    expect(beatFocus(key, ['choice:m4-schluessel-telefon'])).toBe('kryptolabor');
  });
});

describe('3.2 focus für alle Beats', () => {
  const hasPuzzle = (b: Beat) => b.enter.some((e) => e.type === 'puzzle');

  it('jeder Beat mit Rätsel hat focus', () => {
    for (const b of BEATS.filter(hasPuzzle)) expect(b.focus, b.id).toBeDefined();
  });

  it('die Fokus-App ist zu diesem Zeitpunkt freigeschaltet (alle Zwischenstände der Story)', () => {
    for (const s of ALL) {
      const focus = beatFocus(BEATS[s.beat], s.flags);
      if (focus) expect(hasApp(s, focus), `${beatOf(s)} → ${focus}`).toBe(true);
    }
  });
});

describe('3.3 Vorrang-Regel glowTarget (design.md D4)', () => {
  const m3profile = byBeat('m3-profile');

  it('Stufe 1: das Ziel des aktiven Tipps', () => {
    expect(glowTarget({ ...m3profile, tip: 'tip.m3.chat' })).toBe('chat');
    expect(glowTarget({ ...allRead(m3profile), tip: 'tip.desktop' })).toBe('mail');
  });

  it('Stufe 2: Chat mit Ungelesenem vor Mail mit Ungelesenem', () => {
    const s = { ...readAllBut(m3profile, ['nyx']), readMails: [], tip: null };
    expect(glowTarget(s)).toBe('chat');
    expect(glowTarget({ ...s, readUpTo: allRead(s).readUpTo })).toBe('mail');
  });

  it('Stufe 3: die Fokus-App, nur wenn sie neu ist; sonst keines', () => {
    const s = { ...allRead(m3profile), tip: null };
    expect(s.newApps).toContain('browser');
    expect(glowTarget(s)).toBe('browser');
    expect(glowTarget({ ...s, newApps: s.newApps.filter((a) => a !== 'browser') })).toBeNull();
  });

  it('L7 (m3-profile): zuerst der Chat (ungelesen), nach dem Lesen der Browser', () => {
    const s = { ...m3profile, tip: null, readMails: [...m3profile.mails] };
    expect(glowTarget(s)).toBe('chat');
    expect(glowTarget(allRead(s))).toBe('browser');
  });

  it('L8: erst der Chat, dann die neue App (Pinnwand, Werkstatt, Mail mit Formular, Terminal)', () => {
    for (const [beat, app] of [['m4-board', 'pinnwand'], ['m8-workshop', 'werkstatt'], ['m10-report', 'mail'], ['m12-whoami', 'terminal']] as const) {
      const s = { ...byBeat(beat), tip: null, readMails: [...byBeat(beat).mails] };
      expect(glowTarget(s), beat).toBe('chat');
      expect(glowTarget(allRead(s)), beat).toBe(app);
    }
  });

  it('Smartphone: die Benachrichtigung geht allem vor', () => {
    const p2 = ALL[0];
    expect(phoneGlowTarget(p2, null)).toBe('notification');
    expect(phoneGlowTarget(readAllBut(p2), null)).toBe('messages');
    expect(phoneGlowTarget(readAllBut(p2), 'ayla')).toBe('messages');
    expect(phoneGlowTarget(p2, 'ayla')).toBe('messages');
  });

  it('nur freigeschaltete Apps kommen in Frage', () => {
    const s = { ...allRead(m3profile), tip: 'tip.m4.chat' as const, apps: m3profile.apps.filter((a) => a !== 'chat') };
    expect(glowTarget(s)).not.toBe('chat');
  });
});

describe('3.7 „Neu“ für Bericht und Handbuch', () => {
  it('ein neues Formular nimmt die Mail-App wieder in newApps auf, ohne Zahl', () => {
    const before = byBeat('m2-prozess');
    const opened = reducer({ ...before, newApps: [] }, { type: 'emit', event: 'process.killed:skingen', now: 1 });
    expect(beatOf(opened)).toBe('m2-bericht');
    expect(opened.newApps).toContain('mail');
  });
});

describe('4 Tipps an Chat-Wahlen', () => {
  /** Alle `tip`-Effekte der Story (enter, on, Bedingungen), rekursiv eingesammelt. */
  function tipsIn(x: unknown, out: string[] = []): string[] {
    if (Array.isArray(x)) x.forEach((y) => tipsIn(y, out));
    else if (x && typeof x === 'object') {
      const o = x as Record<string, unknown>;
      if (o.type === 'tip' && typeof o.textId === 'string') out.push(o.textId);
      Object.values(o).forEach((y) => tipsIn(y, out));
    }
    return out;
  }

  it('4.1 an jeder Grenze ist ein Tipp mit Ziel Chat aktiv, ebenso nach „Auftrag annehmen“ in M2', () => {
    for (const id of ['m2-grenze', 'm3-grenze', 'm4-grenze']) {
      const s = byBeat(id);
      expect(s.tip, id).not.toBeNull();
      expect(tipTarget(s.tip), id).toBe('chat');
    }
    expect(BEATS.find((b) => b.id === 'm2-auftrag')!.enter).toContainEqual({ type: 'tip', textId: 'tip.m2.chat' });
  });

  it('4.3 jeder Tipp in story.ts hat genau ein Ziel (TIP_TARGET oder TIP_SELECTORS)', () => {
    const tips = [...new Set(tipsIn(BEATS))];
    expect(tips.length).toBeGreaterThan(8);
    for (const t of tips) {
      const n = Number(Object.hasOwn(TIP_TARGET, t)) + Number(Object.hasOwn(TIP_SELECTORS, t));
      expect(n, t).toBe(1);
    }
  });
});

describe('10 Bericht in der Mail-App: Story und Inhalte (design.md D17)', () => {
  const all = playAll();

  it('nach report.sent:<id> steht die Antwort-Mail im Posteingang (ag, kiste, botschaften)', () => {
    for (const id of ['ag', 'kiste', 'botschaften']) {
      const i = all.findIndex((s) => s.flags.includes(`report.sent:${id}`));
      expect(i, id).toBeGreaterThan(0);
      expect(all[i].mails, id).toContain(`reply-${id}`);
      expect(all[i - 1].mails, id).not.toContain(`reply-${id}`);
    }
  });

  it('Antwort-Mails: Betreff höchstens 6 Wörter; done-Texte verweisen auf die Mail', () => {
    for (const def of Object.values(REPORTS)) {
      if (!def.replyMail) continue;
      expect(MAILS[def.replyMail].subject.split(/\s+/).length, def.id).toBeLessThanOrEqual(6);
      expect(resolveText(TEXTS[def.done], 'admin'), def.id).toMatch(/Posteingang/);
    }
  });

  it('Bericht-Beats führen zur Mail, keine schaltet eine App „bericht“ frei', () => {
    for (const id of ['m10-report', 'm2-bericht', 'm3-bericht', 'm4-bericht']) {
      const b = BEATS.find((x) => x.id === id)!;
      expect(b.focus, id).toBe('mail');
      expect(JSON.stringify(b), id).not.toMatch(/"app":"bericht"/);
    }
  });

  it('Direkteinstieg M2 bis M4: bericht.*-Texte erst im Bericht-Beat erreichbar', () => {
    const reducer = createReducer(BEATS);
    for (const m of ['m2', 'm3', 'm4'] as const) {
      const s = reducer(initialState(), { type: 'startMission', mission: m, settings: DEFAULT_SETTINGS, name: 'Nova', now: 1 });
      expect(reportFormActive(s), m).toBeNull();
      const texts = reachableTexts(s).join('\n');
      expect(texts, m).not.toContain(resolveText(TEXTS['bericht.send'], 'admin'));
    }
  });
});

describe('11.1 Pinnwand: jede Karte gehört zu genau einer Mission (design.md D18)', () => {
  const missionAt = (beatIndex: number) => currentMission({ beat: beatIndex } as GameState).id;
  const marksOf = (n: FsNode): string[] => [...(n.lines ?? []).flatMap((l) => (l.marks ?? []).map((m) => m.clue)), ...(n.children ?? []).flatMap(marksOf)];

  it('jede Karte hat eine bekannte Mission', () => {
    const ids = new Set(MISSIONS.map((m) => m.id));
    for (const c of Object.values(CLUES)) expect(ids.has(c.mission), c.id).toBe(true);
  });

  it('clue-Effekte und sammelbare Stellen legen nur Karten ihrer Mission an', () => {
    BEATS.forEach((b, i) => {
      for (const e of [...b.enter, ...Object.values(b.on ?? {}).flat()]) {
        if (e.type === 'clue') expect(CLUES[e.id].mission, `${b.id}: ${e.id}`).toBe(missionAt(i));
      }
    });
    const sources: Array<[string, string[]]> = [
      ['m1', [...PAGES_SOURCE.matchAll(/<Clue id="([^"]+)"/g)].map((m) => m[1])],
      ['m2', marksOf(AGPC_ROOT)],
      ['m3', [...marksOf(KISTE_ROOT), FLAG_CLUE, SHARED_NET_CLUE]],
      ['m4', CRYPTO_FILES.flatMap((f) => Object.values(f.marks ?? {}).flat().map((m) => m.clue))],
    ];
    for (const [mission, ids] of sources) {
      expect(ids.length, mission).toBeGreaterThan(0);
      for (const id of ids) expect(CLUES[id]?.mission, id).toBe(mission);
    }
  });
});

describe('12.1/12.2 Beat und Spielzeit einer Nachricht (design.md D19)', () => {
  const effectsOf = (b: Beat) => [...b.enter, ...Object.values(b.on ?? {}).flat()];

  it('jede Nachrichten-textId liegt in genau einem Beat', () => {
    const seen = new Map<string, Set<string>>();
    for (const b of BEATS) for (const e of effectsOf(b)) if (e.type === 'message') seen.set(e.textId, (seen.get(e.textId) ?? new Set()).add(b.id));
    for (const [id, beats] of seen) expect([...beats], id).toHaveLength(1);
    expect(seen.size).toBeGreaterThan(50);
  });

  it('jeder Beat mit Nachricht hat time; Zeit steigt innerhalb einer Mission monoton', () => {
    let last: { mission: string; key: string } | null = null;
    BEATS.forEach((b, i) => {
      if (!effectsOf(b).some((e) => e.type === 'message')) return;
      expect(b.time, b.id).toBeDefined();
      expect(b.time!.at, b.id).toMatch(/^\d\d:\d\d$/);
      const mission = currentMission({ beat: i } as GameState).id;
      const key = `${String(b.time!.day).padStart(2, '0')} ${b.time!.at}`;
      if (last && last.mission === mission) expect(key > last.key, b.id).toBe(true);
      last = { mission, key };
    });
  });

  it('Mission und Zeit einer Nachricht; unbekannte Nachricht gehört zur aktuellen Mission, ohne Zeit', () => {
    const m2 = BEATS.findIndex((b) => b.id === 'm2-auftrag');
    const textId = BEATS[m2].enter.find((e) => e.type === 'message') as { textId: string } | undefined;
    const id = textId?.textId ?? (Object.values(BEATS[m2].on ?? {}).flat().find((e) => e.type === 'message') as { textId: string }).textId;
    expect(beatOfMessage(id)).toBe(m2);
    expect(messageMeta(id, { beat: 0 })).toEqual({ mission: MISSIONS.find((m) => m.id === 'm2'), time: { day: 3, at: '16:20' } });
    expect(timeLabel({ day: 3, at: '16:20' })).toBe('Tag 3 · 16:20');
    const unknown = messageMeta('gibt-es-nicht', { beat: m2 });
    expect(unknown.mission.id).toBe('m2');
    expect(unknown.time).toBeUndefined();
  });

  it('Lesebudget: Zeiten stehen nur im Inhalt der Beats, kein Zeitfeld im Spielstand', () => {
    const end = playAll().at(-1)!;
    expect(JSON.stringify(end)).not.toMatch(/"time"|"\d\d:\d\d"/);
  });
});
