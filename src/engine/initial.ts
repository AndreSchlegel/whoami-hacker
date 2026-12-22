import { initialTerminal } from '../logic/terminal';
import { SAVE_VERSION, type GameState, type Settings } from './types';

export const DEFAULT_SETTINGS: Settings = {
  style: 'admin',
  fontSize: 'normal',
  effects: true,
  frame: true,
  background: 'raster',
  avatar: 'initial',
  color: 'minze',
};

/** Anfangszustand vor dem ersten Beat. Eigenes Modul, damit `logic/missionStart` ihn ohne Importzyklus nutzen kann. */
export function initialState(settings: Settings = DEFAULT_SETTINGS): GameState {
  return {
    version: SAVE_VERSION,
    beat: -1,
    scene: 'phone',
    settings,
    name: null,
    rank: -1,
    apps: [],
    newApps: [],
    commands: [],
    handbook: [],
    newHandbook: [],
    mails: [],
    pages: [],
    messages: [],
    chosen: {},
    readUpTo: {},
    readMails: [],
    sentReports: [],
    cluesSeen: 0,
    blocked: [],
    clues: [],
    attempts: [],
    flags: [],
    overlay: null,
    tip: null,
    puzzle: null,
    terminal: initialTerminal(),
    toast: null,
    counter: 0,
    remote: null,
    devices: [],
    access: [],
    login: null,
    net: null,
    crypto: null,
    marks: {},
    dials: {},
  };
}
