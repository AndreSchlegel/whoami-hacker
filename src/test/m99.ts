/**
 * Test-Mission `m99` für den Schutzrahmen und das Missionsende (prepare-social-missionen 5.1). Sie existiert nur in den
 * Tests: `installM99` hängt sie an die echten Inhalte an und gibt eine Funktion zum Aufräumen zurück. Die Beats tragen die
 * in der Schnittstelle festgelegten Namen `m99-tor` und `m99-ende`.
 */
import { BEATS } from '../content/de/story';
import { MISSIONS } from '../content/de/missions';
import { MISSION_ENDS } from '../content/de/missionEnds';
import { HINTS, TEXTS, type TextKey } from '../content/de/texts';
import { UI, type UiKey } from '../content/de/ui';
import type { Beat, GameState, MissionDef, MissionId, StartProfile } from '../engine/types';
import { SAVE_V11_M4_ZU } from '../engine/fixtures/saveV11';
import { restoreState } from '../engine/persistence';

export const M99 = 'm99' as MissionId;
export const M98 = 'm98' as MissionId;
const tk = (k: string) => k as TextKey;

/** Wörter, die nur in der Mission selbst vorkommen: Nach dem Ausstieg darf keins im DOM stehen. */
export const M99_INHALT = 'Zimtschnecke';
export const M99_TEXTE = {
  'm99.thema': 'Streit um ein Fahrrad',
  'm99.zusatz': 'Wenn du magst, spiel zusammen mit jemandem.',
  'm99.wichtig': 'Lesetext: Hol dir Hilfe, schreib auf, was war, und bleib nicht allein damit.',
  'm99.karte': 'Schutzkarte: Du bist nicht schuld. Hol jemanden dazu.',
  'm99.blatt': 'Hilfe holen ist mutig.',
  'm99.ende.titel': 'Test-Auftrag geschafft',
  'm99.ende.text': 'Rückblick auf den Test-Auftrag.',
  'm99.nachricht': `${M99_INHALT}: Was machst du?`,
  'm99.aufgabe': 'Lies die Nachricht im Chat.',
  'm98.aufgabe': 'Schau in den nächsten Auftrag.',
};
const M99_UI = {
  'mission.m99.title': 'Mission 99: Prüfstand',
  'mission.m99.teaser': 'Ein Auftrag nur für die Tests.',
  'mission.m98.title': 'Mission 98: Danach',
  'mission.m98.teaser': 'Folgt auf den Prüfstand.',
};

const start: StartProfile = {
  rank: 4,
  scene: 'desktop',
  apps: ['mail', 'handbook', 'terminal'],
  commands: ['help', 'whoami', 'clear'],
  handbook: ['kodex'],
  pages: [],
  flags: ['start.direct', 'pwmanager.setup'],
};

export const m99Beats = (sensitive: boolean): Beat[] => [
  { id: 'm99-tor', task: sensitive ? undefined : tk('m99.aufgabe'), enter: [], until: [sensitive ? 'gate.play:m99' : 'm99.los'] },
  {
    id: 'm99-szene',
    task: tk('m99.aufgabe'),
    enter: [
      { type: 'unlockApp', app: 'chat' },
      { type: 'message', conv: 'nyx', textId: tk('m99.nachricht') },
      { type: 'puzzle', id: 'm99-raetsel' },
    ],
    until: ['m99.eins'],
  },
  { id: 'm99-wahl', task: tk('m99.aufgabe'), enter: [{ type: 'flag', flag: 'm99.geheim' }], until: ['m99.zwei'] },
  { id: 'm99-ende', enter: [{ type: 'missionEnd', mission: M99 }], until: ['mission.closed:m99'] },
];
export const M98_BEATS: Beat[] = [{ id: 'm98-start', task: tk('m98.aufgabe'), enter: [{ type: 'flag', flag: 'm98.da' }], until: ['m98.fertig'] }];

export const m98Def: MissionDef = { id: M98, title: 'mission.m98.title' as UiKey, teaser: 'mission.m98.teaser' as UiKey, firstBeat: 'm98-start', start: { ...start }, solutionMarkers: [] };
const m99Def = (sensitive: boolean): MissionDef => ({
  id: M99,
  title: 'mission.m99.title' as UiKey,
  teaser: 'mission.m99.teaser' as UiKey,
  firstBeat: 'm99-tor',
  start,
  solutionMarkers: [],
  ...(sensitive
    ? { sensitive: { topic: tk('m99.thema'), note: tk('m99.zusatz'), essentials: tk('m99.wichtig'), card: tk('m99.karte'), folder: tk('m99.blatt'), handbook: ['phishing'] } }
    : {}),
});

/**
 * Hängt `m99` (und mit `follow` die Folgemission `m98`) direkt hinter Mission 4. Spätere echte Missionen sind solange
 * herausgenommen, damit die Tests des Schutzrahmens nicht von ihnen abhängen. Aufruf der Rückgabe räumt auf.
 */
export function installM99({ sensitive = true, follow = false }: { sensitive?: boolean; follow?: boolean } = {}): () => void {
  const missions = MISSIONS.findIndex((m) => m.id === 'm4') + 1;
  const next = MISSIONS[missions]?.firstBeat;
  const beats = next ? BEATS.findIndex((b) => b.id === next) : BEATS.length;
  const laterBeats = BEATS.splice(beats);
  const laterMissions = MISSIONS.splice(missions);
  BEATS.push(...m99Beats(sensitive), ...(follow ? M98_BEATS : []));
  MISSIONS.push(m99Def(sensitive), ...(follow ? [m98Def] : []));
  Object.assign(TEXTS, M99_TEXTE);
  Object.assign(UI, M99_UI);
  HINTS['m99-raetsel'] = ['Tipp eins', 'Tipp zwei', 'Tipp drei'];
  MISSION_ENDS[M99] = { title: tk('m99.ende.titel'), recap: [tk('m99.ende.text')], folder: tk('m99.blatt') };
  return () => {
    BEATS.splice(beats, BEATS.length, ...laterBeats);
    MISSIONS.splice(missions, MISSIONS.length, ...laterMissions);
    for (const k of Object.keys(M99_TEXTE)) delete (TEXTS as Record<string, unknown>)[k];
    for (const k of Object.keys(M99_UI)) delete (UI as Record<string, unknown>)[k];
    delete HINTS['m99-raetsel'];
    delete MISSION_ENDS[M99];
  };
}

/** Spielstand am ersten Beat nach Mission 4: mit installierter Test-Mission also vor `m99-tor` bzw. an dessen Tor. */
export const atM99 = (now = 1_000): GameState => restoreState(SAVE_V11_M4_ZU, now);
