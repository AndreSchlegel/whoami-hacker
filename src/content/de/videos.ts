import type { TextDef } from '../../engine/types';
import type { MetaphorId } from './metaphern';
import { UI } from './ui';

/**
 * Erklärvideos im Handbuch (explainer-videos, design.md D10–D16). Ein Video besteht aus Szenen mit Untertitel, Dauer
 * und einer Bildbeschreibung; der Player (`ui/explainer/Player.tsx`) zeichnet sie mit SVG und CSS, ohne Ton.
 *
 * Aufbau (D16): zuerst das allgemeine Konzept mit einer durchgehenden Metapher aus `metaphern.ts` (Bild und Fachwort
 * nebeneinander), dann genau eine Szene „Wo der Vergleich hinkt“, der Bezug zum Spiel höchstens am Ende. Keine Figur
 * des Spiels, getippt wird von einem namenlosen Cursor. Untertitel ohne Lexikon-Verweise, mit Lesezeit
 * (≥ 1500 + 600 × Wörter ms, `videos.content.test.ts`).
 *
 * Bildarten kommen mit ihren Videos dazu (D14): Schritt 2 bringt `terminal` und `board`, später folgen `tree`,
 * `packets`, `book`, `house` und `wheel`.
 */
export type VideoId = 'terminal';

export type SceneRole = 'konzept' | 'hinkt' | 'spiel';

/** Eine Zeile im Terminal-Bild: Eingabe (Zeichen für Zeichen), Ergänzung per Tab, per Pfeil hoch zurückgeholt, Ausgabe. */
export interface TerminalLine {
  /** Getippter Teil der Eingabe (bei `recall` der zurückgeholte Befehl). */
  input?: string;
  /** Rest, den Tab ergänzt („wh“ + „oami“). */
  complete?: string;
  /** Die Eingabe kommt mit der Pfeiltaste nach oben zurück, statt getippt zu werden. */
  recall?: boolean;
  output?: string[];
}

export interface TerminalPicture {
  kind: 'terminal';
  lines: TerminalLine[];
}

/** Ruhige Text-Tafel (Konzept-Szenen, „Wo der Vergleich hinkt“); die erste Zeile ist die Überschrift. */
export interface BoardPicture {
  kind: 'board';
  lines: string[];
  /** Kleines Symbol neben der Tafel. */
  icon?: 'eis';
}

export type ScenePicture = TerminalPicture | BoardPicture;

export interface Scene {
  id: string;
  role: SceneRole;
  caption: TextDef;
  durationMs: number;
  picture: ScenePicture;
}

export interface VideoDef {
  id: VideoId;
  title: string;
  /** Handbuch-Eintrag, an dem das Video hängt. */
  handbook: string;
  /** Allgemeines Informatik-Konzept des Videos. */
  concept: string;
  /** Bilder aus der Bilderliste (D15), die das Video trägt. */
  metaphors: MetaphorId[];
  scenes: Scene[];
}

const fill = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => p[k] ?? '');

/** Meldung des Spiels zu einem unbekannten Befehl mit Vorschlag, auf zwei Zeilen (passt auf die Bühne). */
const unknownSuggest = fill(UI['term.unknownSuggest'], { input: 'whoamu', suggestion: 'whoami' }).split(/(?<=\.) /);

export const VIDEOS: Record<VideoId, VideoDef> = {
  terminal: {
    id: 'terminal',
    title: 'Terminal: Mit dem Computer in Befehlen sprechen',
    handbook: 'terminal',
    concept: 'Kommandozeile: Befehl, Option und Hilfe',
    metaphors: ['terminal'],
    scenes: [
      {
        id: 'eisdiele',
        role: 'konzept',
        durationMs: 9000,
        caption: 'An der Eisdiele bestellst du kurz und genau: „Eine Kugel Erdbeere, bitte.“',
        picture: { kind: 'board', lines: ['An der Eisdiele', '„Eine Kugel Erdbeere,', 'bitte.“'], icon: 'eis' },
      },
      {
        id: 'befehl',
        role: 'konzept',
        durationMs: 9000,
        caption: 'Im Terminal heißt die Bestellung Befehl: Du tippst ihn und drückst Enter.',
        picture: { kind: 'terminal', lines: [{ input: 'whoami', output: ['gast'] }] },
      },
      {
        id: 'eiskarte',
        role: 'konzept',
        durationMs: 9500,
        caption: 'Die Eiskarte zeigt, was es gibt. Im Terminal ist das help.',
        picture: {
          kind: 'terminal',
          lines: [
            {
              input: 'help',
              output: ['help      zeigt deine Befehle', 'whoami    zeigt, wer du bist', 'clear     leert das Terminal'],
            },
          ],
        },
      },
      {
        id: 'extrawunsch',
        role: 'konzept',
        durationMs: 10000,
        caption: 'Ein Extrawunsch wie „mit Sahne“ heißt bei Befehlen Option: ein Minus und ein Buchstabe.',
        picture: { kind: 'board', lines: ['Extrawunsch = Option', '„… mit Sahne, bitte.“', '<befehl> -<buchstabe>'], icon: 'eis' },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 13500,
        caption: 'An der Eisdiele versteht man auch „Erdbeer, eine Kugel“. Der Computer führt nur aus, was genau dasteht, und rät nicht.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Der Computer rät nicht.'] },
      },
      {
        id: 'hilfe',
        role: 'spiel',
        durationMs: 7500,
        caption: 'help whoami erklärt dir einen einzelnen Befehl genauer.',
        picture: { kind: 'terminal', lines: [{ input: 'help whoami', output: [UI['term.detail.whoami'], UI['term.example.whoami']] }] },
      },
      {
        id: 'tab',
        role: 'spiel',
        durationMs: 9500,
        caption: 'Tab ergänzt angefangene Namen. Die Pfeiltaste nach oben holt deinen letzten Befehl zurück.',
        picture: {
          kind: 'terminal',
          lines: [
            { input: 'wh', complete: 'oami', output: ['gast'] },
            { input: 'whoami', recall: true, output: ['gast'] },
          ],
        },
      },
      {
        id: 'unbekannt',
        role: 'spiel',
        durationMs: 10500,
        caption: 'Ein unbekannter Befehl macht nichts kaputt. Das Terminal macht einen Vorschlag, führt aber nichts aus.',
        picture: { kind: 'terminal', lines: [{ input: 'whoamu', output: unknownSuggest }] },
      },
    ],
  },
};

/** Gesamtdauer eines Videos in Millisekunden. */
export const videoDuration = (v: VideoDef) => v.scenes.reduce((sum, s) => sum + s.durationMs, 0);
