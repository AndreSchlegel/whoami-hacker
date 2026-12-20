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
export type VideoId = 'terminal' | 'dateien';

export type SceneRole = 'konzept' | 'hinkt' | 'spiel';

/** Eine Zeile im Terminal-Bild: Eingabe (Zeichen für Zeichen), Ergänzung per Tab, per Pfeil hoch zurückgeholt, Ausgabe. */
export interface TerminalLine {
  /** Getippter Teil der Eingabe (bei `recall` der zurückgeholte Befehl). */
  input?: string;
  /** Rest, den Tab ergänzt („wh“ + „oami“). */
  complete?: string;
  /** Die Eingabe kommt mit der Pfeiltaste nach oben zurück, statt getippt zu werden. */
  recall?: boolean;
  /** Ordner im Prompt (Vorgabe „~“), etwa „~/Schule“ nach `cd Schule`. */
  cwd?: string;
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

/** Ein Eintrag im Dateisystem: mit `children` ein Ordner (auch leer), ohne eine Datei. */
export interface TreeNode {
  name: string;
  children?: TreeNode[];
}

/**
 * Ordner als Schubladen in Schubladen oder als Baum (Video „Dateien“). Pfade der Knoten ergeben sich aus den Namen
 * („/“ als Wurzel, darunter „/home“, „/home/kim“ …).
 */
export interface TreePicture {
  kind: 'tree';
  /** `schubladen`: verschachtelte Kästen, der innerste zeigt seinen Inhalt als Schubladen; `baum`: eingerückt mit Linien. */
  view: 'schubladen' | 'baum';
  nodes: TreeNode[];
  /** Pfade der Ordner, deren Inhalt zu sehen ist. */
  open: string[];
  /** Pfad, der als Wegbeschreibung ruhig leuchtet; seine Teile leuchten nacheinander auf. */
  highlight?: string;
}

export type ScenePicture = TerminalPicture | BoardPicture | TreePicture;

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

/**
 * Beispielordner des Videos „Dateien“ (D5): /home/kim mit Musik, Schule und Spiele, ohne die Ordnernamen des ag-pc und
 * ohne Namen mit Punkt am Anfang.
 */
const KIM: TreeNode = {
  name: 'kim',
  children: [
    { name: 'Musik', children: [{ name: 'lied.mp3' }] },
    { name: 'Schule', children: [{ name: 'stundenplan.txt' }] },
    { name: 'Spiele', children: [] },
    { name: 'witze.txt' },
  ],
};
/** Der ganze Baum von der Wurzel bis zu kim. */
export const DATEIEN_BAUM: TreeNode[] = [{ name: '/', children: [{ name: 'home', children: [KIM] }] }];
/** Nur die Schublade kim mit ihrem Inhalt (auch Bild der Einführungskarte, ohne Baum). */
export const DATEIEN_SCHUBLADE: TreeNode[] = [KIM];
const kimLs = (KIM.children ?? []).map((n) => (n.children ? `${n.name}/` : n.name));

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
  dateien: {
    id: 'dateien',
    title: 'Wie Dateien und Ordner aufgebaut sind',
    handbook: 'dateien-pfade',
    concept: 'Dateisystem: Ordner, Baum und Pfad',
    metaphors: ['ordner', 'pfad'],
    scenes: [
      {
        id: 'schublade',
        role: 'konzept',
        durationMs: 13000,
        caption: 'Ein Ordner ist wie eine Schublade. In der Schublade kim liegen eine Datei und weitere Schubladen: Musik, Schule, Spiele.',
        picture: { kind: 'tree', view: 'schubladen', nodes: DATEIEN_SCHUBLADE, open: ['/kim'] },
      },
      {
        id: 'baum',
        role: 'konzept',
        durationMs: 14000,
        caption: 'Alle Schubladen zusammen bilden das Dateisystem. Gezeichnet sieht es aus wie ein Baum: oben die Wurzel /, darunter home und kim.',
        picture: { kind: 'tree', view: 'baum', nodes: DATEIEN_BAUM, open: ['/', '/home', '/home/kim'] },
      },
      {
        id: 'pfad',
        role: 'konzept',
        durationMs: 13500,
        caption: 'Ein Pfad ist die Wegbeschreibung: /home/kim/Musik heißt ab der Wurzel nach home, dann kim, dann Musik. Schrägstriche trennen die Schritte.',
        picture: { kind: 'tree', view: 'baum', nodes: DATEIEN_BAUM, open: ['/', '/home', '/home/kim', '/home/kim/Musik'], highlight: '/home/kim/Musik' },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 15000,
        caption: 'Eine Schublade wird irgendwann voll, ein Ordner kaum. Er ist nur eine Liste von Namen, die Daten liegen woanders auf dem Speicher.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Ein Ordner ist nur', 'eine Liste von Namen.'] },
      },
      {
        id: 'pwd-ls',
        role: 'spiel',
        durationMs: 10500,
        caption: 'Im Terminal zeigt pwd, in welchem Ordner du bist. ls zeigt, was darin liegt.',
        picture: {
          kind: 'terminal',
          lines: [
            { input: 'pwd', output: ['/home/kim'] },
            { input: 'ls', output: kimLs },
          ],
        },
      },
      {
        id: 'cd-cat',
        role: 'spiel',
        durationMs: 10000,
        caption: 'cd wechselt in einen Ordner, und cat zeigt, was in einer Datei steht.',
        picture: {
          kind: 'terminal',
          lines: [
            { input: 'cd Schule' },
            { input: 'cat stundenplan.txt', cwd: '~/Schule', output: ['Montag: Mathe, Deutsch, Sport'] },
          ],
        },
      },
    ],
  },
};

const treeNames = (nodes: readonly TreeNode[]): string[] => nodes.flatMap((n) => [n.name, ...treeNames(n.children ?? [])]);

/** Alle Texte, die im Bild einer Szene stehen (für Inhaltstests: Spoiler, Bilderliste). */
export function pictureTexts(p: ScenePicture): string[] {
  switch (p.kind) {
    case 'terminal':
      return p.lines.flatMap((l) => [l.input ?? '', l.complete ? `${l.input ?? ''}${l.complete}` : '', ...(l.output ?? [])]).filter(Boolean);
    case 'board':
      return p.lines;
    case 'tree':
      return [...treeNames(p.nodes), p.highlight ?? ''].filter(Boolean);
  }
}

/** Gesamtdauer eines Videos in Millisekunden. */
export const videoDuration = (v: VideoDef) => v.scenes.reduce((sum, s) => sum + s.durationMs, 0);
