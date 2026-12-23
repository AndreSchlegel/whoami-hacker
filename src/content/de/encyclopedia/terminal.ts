import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Terminal und Kommandozeile“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/terminal.md). */
export const terminal: EncyclopediaArticle = {
  id: 'terminal',
  title: 'Terminal und Kommandozeile',
  block: 'system',
  keywords: ['Terminal', 'Kommandozeile', 'Konsole', 'Shell', 'Befehl', 'Eingabeaufforderung', 'Prompt'],
  core: 'Im Terminal sprichst du mit dem Computer in kurzen Befehlen statt mit Klicks.',
  picture: 'befehl',
  short:
    'Die meisten Menschen bedienen Computer mit Maus, Fingern und bunten Symbolen. Es geht aber auch mit Text. Dafür gibt es das Terminal, auch Kommandozeile oder Konsole genannt.\n\nDort tippst du einen Befehl und drückst Enter. Der Computer antwortet ebenfalls mit Text.\n\nVor deiner Eingabe steht der Prompt. Er zeigt oft, wer du bist und in welchem Ordner du gerade bist.\n\nDer Befehl whoami heißt zum Beispiel „Wer bin ich?“. Der Computer antwortet dann mit deinem Benutzernamen.\n\nFachleute mögen das Terminal, weil es schnell ist. Viele Aufgaben lassen sich damit genau beschreiben und wiederholen.\n\nKeine Sorge: Ein unbekannter Befehl macht nichts kaputt. Der Computer sagt dann nur, dass er ihn nicht kennt.',
  deep:
    'Das Programm, das deine Befehle liest und ausführt, heißt Shell. Bekannte Shells sind Bash und Zsh auf Linux und macOS sowie PowerShell auf Windows. Ein Befehl hat oft einen Namen und dahinter Zusatzangaben, die Argumente. Zum Beispiel pwd („print working directory“) zeigt den Ordner, in dem du gerade bist.\n\nFrüher gab es nur Text auf dem Bildschirm. Fenster und Maus kamen erst in den 1980er-Jahren bei Heimcomputern an. Trotzdem ist das Terminal nicht veraltet: Server im Internet haben oft gar keinen Bildschirm und werden nur über Text gesteuert. Und wer immer wieder dieselben Schritte braucht, schreibt sie in ein Skript – eine Datei voller Befehle, die der Computer der Reihe nach abarbeitet.\n\nWichtig: Im echten Terminal gibt es Befehle, die Dateien endgültig löschen oder Einstellungen ändern. Es gibt keinen Papierkorb. Deshalb gilt: nur Befehle ausführen, die du verstehst, und nie Befehle kopieren, die dir Fremde schicken.',
  realLife: [
    'Kopier niemals Befehle aus Chats, Videos oder Nachrichten von Fremden in ein echtes Terminal.',
    'Willst du das Terminal ausprobieren? Frag eine erwachsene Person und nutz einen eigenen Übungsordner.',
    'Befehle wie whoami oder pwd schauen nur nach und verändern nichts.',
  ],
  links: [
    {
      url: 'https://klexikon.zum.de/wiki/Computer',
      label: 'Computer',
      source: 'Klexikon',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Kommandozeile',
      label: 'Kommandozeile',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  terms: [
    {
      id: 'hilfe',
      title: 'Hilfe im Terminal',
      keywords: ['help', 'man', 'Hilfe', 'manual', 'clear'],
      text: 'Niemand kennt alle Befehle auswendig, auch Profis nicht. Darum hat das Terminal eine eingebaute Hilfe. Ein Befehl wie help listet auf, was es gibt. Zu vielen Befehlen gibt es außerdem eine Anleitung, die man mit man aufruft. Das ist kurz für „manual“, also Handbuch. Dort stehen Zweck, Beispiele und alle Optionen eines Befehls. Wird die Ausgabe zu voll, leert clear (Englisch für „leeren“) das Fenster. Die eingegebenen Befehle bleiben dabei im Verlauf, mit der Pfeiltaste nach oben holt man sie zurück.',
    },
    {
      id: 'suchen-verketten',
      title: 'Suchen und Verketten',
      keywords: ['grep', 'Pipe', 'Suchen', 'Filtern', 'Verketten'],
      text: 'Lange Ausgaben im Terminal sind unübersichtlich. Darum gibt es Suchbefehle wie grep. Sie zeigen nur die Zeilen, in denen ein bestimmtes Wort vorkommt. Der Name kommt von „global regular expression print“, grob: Such überall nach einem Muster und zeig die Treffer. Noch praktischer wird das mit der Pipe, dem senkrechten Strich |. Sie gibt die Ausgabe eines Befehls an den nächsten Befehl weiter. So kann man zuerst eine lange Liste erzeugen und sie dann gleich filtern. Fachleute bauen aus kleinen Befehlen auf diese Weise ganze Ketten.',
    },
  ],
};
