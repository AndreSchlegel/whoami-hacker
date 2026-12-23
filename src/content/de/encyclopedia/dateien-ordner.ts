import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Dateien und Ordner“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/dateien-ordner.md). */
export const dateienOrdner: EncyclopediaArticle = {
  id: 'dateien-ordner',
  title: 'Dateien und Ordner',
  block: 'system',
  handbook: ['dateien-pfade', 'versteckte-dateien'],
  keywords: ['Datei', 'Ordner', 'Verzeichnis', 'Pfad', 'Dateiendung', 'Dateiformat', 'Dateisystem'],
  core:
    'Dateien sind gespeicherte Daten mit Namen, Ordner sind Schubladen, und der Pfad ist die Wegbeschreibung dorthin.',
  picture: 'pfad',
  short:
    'Alles, was du auf einem Computer speicherst, landet in Dateien. Ein Foto ist eine Datei, ein Aufsatz auch, ein Lied ebenso.\n\nJede Datei hat einen Namen. Oft endet er mit einem Punkt und ein paar Buchstaben, zum Beispiel .jpg oder .txt. Diese Endung verrät, welche Art von Datei es ist.\n\nDamit man den Überblick behält, gibt es Ordner. Ein Ordner kann Dateien und weitere Ordner enthalten. So entsteht ein Baum aus Ordnern.\n\nDer Weg durch diesen Baum heißt Pfad. Er sieht etwa so aus: Dokumente/Schule/Referat.txt.\n\nJeder Schritt im Pfad ist ein Ordner, ganz am Ende steht die Datei. Mit Pfaden findest du alles wieder, auch im Terminal.',
  deep:
    'Fachleute sagen statt Ordner oft „Verzeichnis“. Ganz oben im Baum steht das Wurzelverzeichnis. Unter Linux und macOS heißt es einfach /, unter Windows beginnt es mit einem Laufwerksbuchstaben wie C:\\.\n\nEs gibt zwei Arten von Pfaden:\n• Absoluter Pfad: beginnt bei der Wurzel, zum Beispiel /home/kim/Bilder. Er funktioniert von überall.\n• Relativer Pfad: beginnt dort, wo du gerade bist. .. bedeutet „eine Ebene nach oben“.\n\nWie Dateien tatsächlich auf der Festplatte oder SSD liegen, regelt das Dateisystem. Es merkt sich auch Zusatzinfos wie Größe, Änderungsdatum und wer die Datei lesen oder ändern darf.\n\nAchtung: Die Endung ist nur ein Teil des Namens. Eine Datei namens Foto.jpg.exe ist in Wahrheit ein Programm. Manche Systeme blenden Endungen aus – das nutzen Betrüger:innen, um Schadprogramme als Bilder zu tarnen.',
  realLife: [
    'Lass dir in den Einstellungen die Dateiendungen anzeigen, dann erkennst du getarnte Programme leichter.',
    'Öffne keine Dateien aus Nachrichten von Unbekannten, auch wenn sie wie Bilder aussehen.',
    'Mach Sicherungskopien von wichtigen Dateien, zum Beispiel auf einem USB-Stick.',
  ],
  links: [
    {
      url: 'https://klexikon.zum.de/wiki/Datei',
      label: 'Datei',
      source: 'Klexikon',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Datei',
      label: 'Datei',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Verzeichnisstruktur',
      label: 'Verzeichnisstruktur',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Dateisystem',
      label: 'Dateisystem',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  terms: [
    {
      id: 'ordner-ansehen',
      title: 'Ordner ansehen und Dateien lesen',
      keywords: ['pwd', 'ls', 'cd', 'cat', 'dir', 'Ordner ansehen', 'Datei lesen'],
      text: 'Im Terminal gibt es für jeden Schritt einen kurzen Befehl. Die Namen sind Abkürzungen aus dem Englischen. pwd („print working directory“) zeigt, in welchem Ordner du gerade bist. ls („list“) listet auf, was in einem Ordner liegt. cd („change directory“) wechselt in einen anderen Ordner, cd .. geht eine Ebene hoch. cat („concatenate“, aneinanderhängen) gibt den Inhalt einer Textdatei aus. Diese Befehle ändern nichts, sie schauen nur. Unter Windows heißen einige anders, etwa dir („directory“) statt ls und type statt cat. Ein Dateimanager wie der Explorer oder der Finder zeigt dasselbe mit Bildern.',
    },
    {
      id: 'versteckte-dateien',
      title: 'Versteckte Dateien',
      keywords: ['versteckt', 'versteckte Dateien', 'Punkt-Dateien', 'unsichtbare Dateien'],
      text: 'Manche Dateien zeigt der Computer nicht von selbst an. Unter Linux und macOS sind das Dateien, deren Name mit einem Punkt beginnt. Windows speichert stattdessen ein Merkmal „versteckt“ an der Datei. Meist stecken darin harmlose Einstellungen von Programmen. So ändert niemand aus Versehen etwas daran. Versteckt heißt aber nicht geschützt: Wer die Anzeige umstellt, sieht sie sofort. Auch Schadprogramme legen sich manchmal so ab, weil kaum jemand hinschaut.',
    },
  ],
};
