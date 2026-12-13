import { BEATS } from '../content/de/story';
import type { Beat, GameState, MissionDef } from '../engine/types';
import { currentMission } from './orientation';

/**
 * Beat, Mission und Spielzeit einer Chat-Nachricht (chat-presentation, design.md D19), abgeleitet aus dem Inhalt:
 * Jede Nachrichten-`textId` steht in genau einem Beat (Inhaltstest). Kein Speicherfeld, keine echte Zeit.
 */
const tables = new WeakMap<readonly Beat[], Map<string, number>>();

function table(beats: readonly Beat[]): Map<string, number> {
  let t = tables.get(beats);
  if (!t) {
    t = new Map();
    beats.forEach((b, i) => {
      for (const e of [...b.enter, ...Object.values(b.on ?? {}).flat()]) if (e.type === 'message' && !t!.has(e.textId)) t!.set(e.textId, i);
    });
    tables.set(beats, t);
  }
  return t;
}

/** Index des Beats, der die Nachricht schickt, oder `undefined` (z. B. Testdaten). */
export function beatOfMessage(textId: string, beats: readonly Beat[] = BEATS): number | undefined {
  return table(beats).get(textId);
}

export interface MessageMeta {
  mission: MissionDef;
  time?: { day: number; at: string };
}

/** Mission und Spielzeit einer Nachricht; unbekannte Nachrichten gehören zur Mission des Spielstands. */
export function messageMeta(textId: string, state: Pick<GameState, 'beat'>, beats: readonly Beat[] = BEATS): MessageMeta {
  const i = beatOfMessage(textId, beats);
  if (i === undefined) return { mission: currentMission(state as GameState, beats) };
  return { mission: currentMission({ beat: i } as GameState, beats), time: beats[i].time };
}

/** „Tag 3 · 16:20“ */
export const timeLabel = (t: { day: number; at: string }) => `Tag ${t.day} · ${t.at}`;
