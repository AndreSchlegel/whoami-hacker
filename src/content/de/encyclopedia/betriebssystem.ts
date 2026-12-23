import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Betriebssystem“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/betriebssystem.md). */
export const betriebssystem: EncyclopediaArticle = {
  id: 'betriebssystem',
  title: 'Betriebssystem',
  block: 'system',
  keywords: [
    'Betriebssystem',
    'Windows',
    'macOS',
    'Linux',
    'Android',
    'iOS',
    'ChromeOS',
    'Software',
    'Updates',
  ],
  core:
    'Das Betriebssystem ist der Chef im Computer: Es verteilt die Arbeit und lässt Programme mit der Hardware sprechen.',
  short:
    'Ein Computer besteht aus Hardware. Das sind die Teile zum Anfassen: Prozessor, Speicher, Bildschirm, Tastatur.\n\nDamit er etwas tut, braucht er Software. Die wichtigste Software ist das Betriebssystem. Es startet als Erstes, wenn du das Gerät einschaltest.\n\nEs kümmert sich um Dateien und Ordner. Es entscheidet, welches Programm gerade rechnen darf. Und es übersetzt zwischen Programmen und Hardware.\n\nBekannte Betriebssysteme sind Windows, macOS und Linux auf Computern. Auf Smartphones laufen meist Android oder iOS. Viele Schulen nutzen ChromeOS auf Chromebooks.\n\nDu merkst das Betriebssystem kaum, aber ohne es könnte keine App laufen. Darum sind Updates so wichtig: Sie reparieren Fehler und schließen Sicherheitslücken.',
  deep:
    'Das Betriebssystem hat mehrere Aufgaben:\n• Prozesse verwalten: Es teilt die Rechenzeit des Prozessors in winzige Stücke auf, sodass viele Programme scheinbar gleichzeitig laufen.\n• Speicher verwalten: Jedes Programm bekommt seinen eigenen Bereich im Arbeitsspeicher und darf nicht einfach in den Bereich anderer schreiben.\n• Dateisystem: Es legt fest, wie Dateien und Ordner auf dem Datenträger gespeichert werden.\n• Rechte: Es merkt sich, welche Benutzer:innen was dürfen. Ein normales Konto darf weniger als ein Administrator-Konto. Das schützt das System vor Fehlern und Schadsoftware.\n• Treiber: Kleine Programme, mit denen das Betriebssystem Geräte wie Drucker oder Kameras steuert.\n\nDer innerste Teil des Betriebssystems heißt Kernel. Linux ist zum Beispiel ein Kernel, den viele Menschen gemeinsam als freie Software entwickeln. Android baut auf diesem Kernel auf.',
  realLife: [
    'Installier Updates für dein Betriebssystem bald, wenn sie angeboten werden – oder frag eine erwachsene Person.',
    'Nutze im Alltag ein normales Benutzerkonto statt eines Administrator-Kontos.',
    'Lade Apps nur aus den offiziellen Stores oder von Seiten, die eine erwachsene Person geprüft hat.',
  ],
  links: [
    {
      url: 'https://klexikon.zum.de/wiki/Software',
      label: 'Software',
      source: 'Klexikon',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Betriebssystem',
      label: 'Betriebssystem',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Basisschutz-fuer-Computer-Mobilgeraete/basisschutz-fuer-computer-mobilgeraete_node.html',
      label: 'Basisschutz für Computer & Mobilgeräte',
      source: 'BSI',
      audience: 'erwachsene',
      checkedAt: '2026-12-12',
    },
  ],
  terms: [
    {
      id: 'autostart',
      title: 'Autostart',
      keywords: ['Autostart', 'Hochfahren', 'Neustart', 'Systemstart'],
      text: 'Manche Programme sollen gleich beim Hochfahren starten, etwa der Virenschutz oder ein Messenger. Dafür führt das Betriebssystem eine Liste, den Autostart. Was dort steht, startet bei jedem Einschalten von selbst, ohne dass jemand klickt. Genau das nutzen auch Schadprogramme: Sie tragen sich ein und kommen nach jedem Neustart wieder. Deshalb reicht es nicht, ein verdächtiges Programm nur zu beenden. Mit einer erwachsenen Person schaut man auch im Autostart nach. Unter Windows zeigt der Task-Manager diese Liste.',
    },
  ],
};
