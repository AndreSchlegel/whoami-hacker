import type { TextDef } from '../../engine/types';
import { DATEIEN_BAUM, DATEIEN_SCHUBLADE, GEHEIM_KARTE, GEHEIM_SCHEIBE, NETZ_LEER, NETZ_PAKETE, type ScenePicture } from './videos';

/**
 * Einführungskarten „Kurz erklärt“ (topic-intros, design.md D1–D4). Eine Karte hängt an einer gewöhnlichen
 * Chat-Nachricht mit dem Textschlüssel `intro.<thema>`; deren Text (in `texts.ts`) ist der Kartentitel und zählt im
 * Lesebudget. Die Schritte zählen nicht, dafür gilt je Karte eine Grenze von 80 Wörtern im Stil admin
 * (`intros.content.test.ts`).
 *
 * Fassungen wie in `texts.ts`: user kurz (mit Befehlen als Chips), admin Standard, root wie admin plus ein Satz
 * „Warum“. Keine Karte nennt eine Option, versteckte Dateien oder eine Lösung (D5). Bilder nach `metaphern.ts`.
 */
export type IntroId = 'terminal' | 'dateien' | 'netzwerk' | 'verschluesselung';

export interface IntroStep {
  text: TextDef;
  /** Befehle, die im Stil user als Vorschlag in die Eingabezeile des Terminals geschrieben werden können. */
  chips?: string[];
  /**
   * Kleines, ruhiges Bild aus dem Szenen-Baukasten der Videos (Endbild, Task 9.1). Es ist für Screenreader
   * ausgeblendet; der Text des Schritts sagt, was es zeigt.
   */
  picture?: ScenePicture;
}

export interface IntroDef {
  id: IntroId;
  /** Chat-Nachricht, an der die Karte hängt; ihr Text ist der Kartentitel. */
  textId: `intro.${IntroId}`;
  steps: IntroStep[];
  /** Handbuch-Eintrag zum Thema (Brücke zum Video ab Schritt 2, D9). */
  handbook?: string;
}

export const INTROS: Record<IntroId, IntroDef> = {
  terminal: {
    id: 'terminal',
    textId: 'intro.terminal',
    handbook: 'terminal',
    steps: [
      {
        text: {
          user: 'Tipp einen Befehl wie whoami und drück Enter. Ein unbekannter Befehl macht nichts kaputt.',
          admin: 'Du tippst einen Befehl und drückst Enter. Der Computer antwortet mit Text, und ein unbekannter Befehl macht nichts kaputt.',
          root: 'Du tippst einen Befehl und drückst Enter. Der Computer antwortet mit Text, und ein unbekannter Befehl macht nichts kaputt. Profis arbeiten gern so, weil ein getippter Befehl schneller und genauer ist als viele Klicks.',
        },
        chips: ['whoami'],
      },
      {
        text: {
          user: 'help zeigt alle deine Befehle. help whoami erklärt einen genauer.',
          admin: 'help zeigt alle deine Befehle. help whoami erklärt einen davon genauer.',
          root: 'help zeigt alle deine Befehle. help whoami erklärt einen davon genauer. So musst du dir nichts merken, sondern weißt, wo es steht.',
        },
        chips: ['help', 'help whoami'],
      },
      {
        text: {
          user: 'Tab ergänzt angefangene Namen. Die Pfeiltaste nach oben holt deinen letzten Befehl zurück.',
          admin: 'Tab ergänzt angefangene Namen. Die Pfeiltaste nach oben holt deinen letzten Befehl zurück.',
          root: 'Tab ergänzt angefangene Namen. Die Pfeiltaste nach oben holt deinen letzten Befehl zurück. Das spart Tipparbeit, und lange Namen schreibst du so ohne Fehler.',
        },
      },
      {
        text: {
          user: 'lexikon terminal schlägt im Lexikon nach. Kürzer geht es mit man.',
          admin: 'lexikon mit einem Begriff schlägt nach, zum Beispiel lexikon terminal. Kürzer geht es mit man.',
          root: 'lexikon mit einem Begriff schlägt nach, zum Beispiel lexikon terminal. Kürzer geht es mit man. help erklärt die Befehle im Spiel, das Lexikon die Begriffe dahinter.',
        },
        chips: ['lexikon terminal'],
      },
    ],
  },
  dateien: {
    id: 'dateien',
    textId: 'intro.dateien',
    handbook: 'dateien-pfade',
    steps: [
      {
        text: {
          user: 'Ordner sind wie Schubladen. Darin liegen Dateien und weitere Schubladen.',
          admin: 'Ordner sind wie Schubladen: Darin liegen Dateien und oft weitere Schubladen.',
          root: 'Ordner sind wie Schubladen: Darin liegen Dateien und oft weitere Schubladen. So bleibt auch bei Tausenden Dateien alles an seinem Platz.',
        },
        // Schubladen, kein Baum: Den Baum zeigt nur das Video (Bilderliste „Ordner“).
        picture: { kind: 'tree', view: 'schubladen', nodes: DATEIEN_SCHUBLADE, open: ['/kim'] },
      },
      {
        text: {
          user: 'Ein Pfad beschreibt den Weg zu einem Ordner, etwa /home/kim/Musik. pwd („print working directory“) zeigt, wo du bist.',
          admin: 'Ein Pfad ist die Wegbeschreibung dorthin, zum Beispiel /home/kim/Musik. pwd („print working directory“) zeigt dir, wo du gerade bist.',
          root: 'Ein Pfad ist die Wegbeschreibung dorthin, zum Beispiel /home/kim/Musik. pwd („print working directory“) zeigt dir, wo du gerade bist. Weil jeder Pfad eindeutig ist, finden auch Programme jede Datei genau.',
        },
        chips: ['pwd'],
        picture: { kind: 'tree', view: 'schubladen', nodes: DATEIEN_BAUM, open: ['/', '/home', '/home/kim'], highlight: '/home/kim/Musik' },
      },
      {
        text: {
          user: 'ls („list“) zeigt den Inhalt, cd („change directory“) wechselt hinein, cat liest eine Datei.',
          admin: 'ls („list“) zeigt, was in einem Ordner liegt, cd („change directory“) wechselt hinein, und cat liest eine Datei.',
          root: 'ls („list“) zeigt, was in einem Ordner liegt, cd („change directory“) wechselt hinein, und cat liest eine Datei. Mit diesen drei Befehlen kommst du überallhin, ganz ohne Maus.',
        },
        chips: ['ls'],
      },
      {
        text: {
          user: 'Optionen stehen nach dem Befehl: Leerzeichen, Minus, Buchstabe. Welche es gibt, verrät help mit dem Befehlsnamen.',
          admin: 'Viele Befehle kennen Optionen: ein Leerzeichen, ein Minus und ein Buchstabe nach dem Befehl. Welche es gibt, verrät help mit dem Befehlsnamen.',
          root: 'Viele Befehle kennen Optionen: ein Leerzeichen, ein Minus und ein Buchstabe nach dem Befehl. Welche es gibt, verrät help mit dem Befehlsnamen. Optionen ändern, wie ein Befehl arbeitet, ohne dass es dafür einen neuen Befehl braucht.',
        },
      },
    ],
  },
  netzwerk: {
    id: 'netzwerk',
    textId: 'intro.netzwerk',
    handbook: 'ip-router',
    steps: [
      {
        text: {
          user: 'Jedes Gerät im Netz hat eine IP-Adresse, wie eine Hausnummer.',
          admin: 'Jedes Gerät im Netz hat eine IP-Adresse, wie eine Hausnummer.',
          root: 'Jedes Gerät im Netz hat eine IP-Adresse, wie eine Hausnummer. Ohne Adresse wüsste das Netz nicht, wohin die Daten sollen.',
        },
        picture: NETZ_LEER,
      },
      {
        text: {
          user: 'Daten reisen wie Postkarten. Der Router ist wie ein Postamt und schickt sie weiter.',
          admin: 'Daten reisen in kleinen Paketen, wie nummerierte Postkarten. Der Router ist wie ein Postamt: Er nimmt sie an und schickt sie weiter.',
          root: 'Daten reisen in kleinen Paketen, wie nummerierte Postkarten. Der Router ist wie ein Postamt: Er nimmt sie an und schickt sie weiter. Geht ein Paket verloren, wird nur dieses eine neu geschickt.',
        },
        picture: NETZ_PAKETE,
      },
      {
        text: {
          user: 'ipconfig zeigt deine IP-Adresse. ping prüft, ob ein Gerät antwortet.',
          admin: 'ipconfig zeigt deine eigene IP-Adresse. ping schickt einem Gerät eine kleine Anfrage, und es antwortet, wenn es erreichbar ist.',
          root: 'ipconfig zeigt deine eigene IP-Adresse. ping schickt einem Gerät eine kleine Anfrage, und es antwortet, wenn es erreichbar ist. So prüfst du zuerst das Einfache, bevor du nach schwierigen Fehlern suchst.',
        },
        chips: ['ipconfig'],
      },
      {
        text: {
          user: 'Wir untersuchen nur Geräte aus dem Auftrag. Fremde Geräte ohne Erlaubnis zu untersuchen ist tabu.',
          admin: 'Wir schauen nur Geräte an, die im Auftrag stehen. Fremde Geräte ohne Erlaubnis zu untersuchen ist tabu.',
          root: 'Wir schauen nur Geräte an, die im Auftrag stehen. Fremde Geräte ohne Erlaubnis zu untersuchen ist tabu. Schon neugieriges Abfragen kann ein Gerät stören und wirkt schnell wie ein Angriff.',
        },
      },
    ],
  },
  verschluesselung: {
    id: 'verschluesselung',
    textId: 'intro.verschluesselung',
    handbook: 'caesar',
    steps: [
      {
        text: {
          user: 'Eine Postkarte in Geheimschrift: Die Adresse kann jede:r lesen, den Text nur die Empfänger:in.',
          admin: 'Eine Postkarte in Geheimschrift: Die Adresse ist lesbar, den Text kann nur die Empfänger:in lesen.',
          root: 'Eine Postkarte in Geheimschrift: Die Adresse ist lesbar, den Text kann nur die Empfänger:in lesen. Die Post muss wissen, wohin die Karte geht, aber nicht, was darauf steht.',
        },
        picture: GEHEIM_KARTE,
      },
      {
        text: {
          user: 'Den Schlüssel kennen nur Absender:in und Empfänger:in. So lesen Fremde nicht mit.',
          admin: 'Den Schlüssel kennen nur Absender:in und Empfänger:in. Verschlüsselung schützt vor Fremden, die unterwegs mitlesen.',
          root: 'Den Schlüssel kennen nur Absender:in und Empfänger:in. Verschlüsselung schützt vor Fremden, die unterwegs mitlesen. Deshalb bleibt eine Nachricht geschützt, auch wenn sie über viele fremde Geräte reist.',
        },
      },
      {
        text: {
          user: 'Caesar schiebt jeden Buchstaben gleich weit. Probier es im Kryptolabor oder mit caesar.',
          admin: 'Caesar schiebt jeden Buchstaben um gleich viele Stellen weiter. Probieren kannst du das im Kryptolabor oder mit caesar.',
          root: 'Caesar schiebt jeden Buchstaben um gleich viele Stellen weiter. Probieren kannst du das im Kryptolabor oder mit caesar. Weil es nur 25 Verschiebungen gibt, ist Caesar schnell durchprobiert.',
        },
        picture: GEHEIM_SCHEIBE,
      },
      {
        text: {
          user: 'Heutige Verfahren sind viel stärker. Wichtig bleibt der Schlüssel.',
          admin: 'Moderne Verfahren sind viel stärker als Caesar. Wichtig bleibt immer der Schlüssel.',
          root: 'Moderne Verfahren sind viel stärker als Caesar. Wichtig bleibt immer der Schlüssel. Er ist heute so lang, dass Durchprobieren länger dauern würde als ein Menschenleben.',
        },
      },
    ],
  },
};

/** Karte zu einer Chat-Nachricht, sonst `undefined` (nur eigene Schlüssel, kein Zugriff über `__proto__`). */
export function introByText(textId: string): IntroDef | undefined {
  if (!textId.startsWith('intro.')) return undefined;
  const id = textId.slice('intro.'.length);
  return Object.hasOwn(INTROS, id) ? INTROS[id as IntroId] : undefined;
}
