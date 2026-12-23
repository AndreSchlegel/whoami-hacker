import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Prozesse“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/prozesse.md). */
export const prozesse: EncyclopediaArticle = {
  id: 'prozesse',
  title: 'Prozesse',
  block: 'system',
  handbook: ['prozesse'],
  keywords: [
    'Prozess',
    'Programm',
    'Task-Manager',
    'Aktivitätsanzeige',
    'Arbeitsspeicher',
    'CPU',
    'Prozessor',
  ],
  core: 'Ein Programm ist ein Rezept, ein Prozess ist das Kochen: das Programm, während es läuft.',
  picture: 'ort',
  short:
    'Auf deinem Computer laufen gerade viel mehr Programme, als du siehst. Jedes laufende Programm nennt man Prozess. Dein Browser ist ein Prozess, das Spiel auch.\n\nViele Prozesse arbeiten im Hintergrund. Sie prüfen auf Updates, zeigen die Uhrzeit an oder verbinden dich mit dem WLAN.\n\nDas Betriebssystem verteilt die Arbeit des Prozessors auf alle Prozesse. Es wechselt so schnell zwischen ihnen hin und her, dass alles gleichzeitig wirkt.\n\nJeder Prozess bekommt außerdem eine Nummer. So kann das System ihn eindeutig erkennen.\n\nWenn ein Computer plötzlich langsam wird oder laut rauscht, braucht oft ein einzelner Prozess sehr viel Rechenkraft. Mit dem Task-Manager kannst du nachsehen, welcher es ist.',
  deep:
    'Die Nummer eines Prozesses heißt Prozess-ID oder kurz PID. Zu jedem Prozess merkt sich das Betriebssystem unter anderem:\n• welches Programm dahintersteckt und wo es gespeichert ist,\n• wie viel Rechenzeit (CPU, „central processing unit“, der Prozessor) und Arbeitsspeicher er gerade braucht,\n• welches Benutzerkonto ihn gestartet hat und welche Rechte er hat.\n\nProzesse können andere Prozesse starten. Beim Hochfahren startet das Betriebssystem zuerst seine eigenen Dienste, danach die Programme, die du benutzt. So entsteht eine Art Familienbaum aus Eltern- und Kindprozessen. Ein Virenschutzprogramm beobachtet laufende Prozesse und schlägt Alarm, wenn sich einer ungewöhnlich verhält.',
  realLife: [
    'Öffne den Task-Manager (Windows: Strg + Umschalt + Esc, Chromebook: Suche + Esc) oder die Aktivitätsanzeige (macOS) – nur ansehen, nichts beenden.',
    'Viele unbekannte Namen sind normal. Wenn dir etwas komisch vorkommt, frag eine erwachsene Person.',
    'Wird dein Gerät plötzlich sehr langsam, nachdem du etwas installiert hast? Erzähl es jemandem, der sich auskennt.',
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
      url: 'https://de.wikipedia.org/wiki/Taskmanager',
      label: 'Taskmanager',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Prozess_(Informatik)',
      label: 'Prozess (Informatik)',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  terms: [
    {
      id: 'prozesse-beenden',
      title: 'Prozesse ansehen und beenden',
      keywords: ['ps', 'Prozess beenden', 'beenden', 'PID', 'Prozessliste'],
      text: 'Welche Prozesse laufen, zeigt unter Windows der Task-Manager, unter macOS die Aktivitätsanzeige. Im Terminal gibt ps („process status“) eine Liste mit Nummer, Name und Rechenlast aus. Jeder Prozess hat eine eigene Nummer, die PID („process identifier“). Mit ihr kann man ihn gezielt beenden. Beenden ist aber nicht löschen: Das Programm liegt weiter auf dem Rechner. Wichtige Systemprozesse beendet man nie, sonst stürzt das Gerät vielleicht ab. Auch ungespeicherte Arbeit kann verloren gehen. Fachleute prüfen deshalb erst Name und Speicherort des Programms, dann handeln sie.',
    },
  ],
};
