import type { FileLine, FsNode, HostDef, HostId, ProcessDef } from '../../engine/types';
import { KISTE_PC } from './kiste';
import { TEST_HANDY } from './planino';

/**
 * Der AG-Laptop „ag-pc“ aus Mission 2 (design.md D6, D5/R4). Dateibaum und Lösungen sind in allen Stilen gleich;
 * der Stil bestimmt nur, welche Prozesse `ps` zeigt. Alle Datei- und Ordnernamen ohne Umlaute (Chromebooks).
 * Dateiinhalte stehen nur hier; das Terminal speichert Verweise (`file.line`), keine Texte.
 */

const line = (text: string, ...marks: Array<[clue: string, mark: string]>): FileLine =>
  marks.length ? { text, marks: marks.map(([clue, mark]) => ({ clue, mark })) } : { text };

const file = (name: string, lines: FileLine[]): FsNode => ({ name, lines });
const dir = (name: string, children: FsNode[], locked?: boolean): FsNode => (locked ? { name, children, locked } : { name, children });

/** Zeile 23 von `autostart.txt` ist der Eintrag des Schummel-Programms (root-Challenge). */
export const AUTOSTART_LINE = 23;

const AUTOSTART: FileLine[] = [
  '# Autostart: Diese Programme startet der Laptop beim Hochfahren.',
  '# Eine Zeile pro Programm. Bitte nur ändern, wenn du weißt, was du tust.',
  'system = /system/system',
  'desktop = /system/desktop',
  'netzwerk = /system/netzwerk',
  'updater = /system/updater',
  'drucker = /system/drucker',
  'uhr = /system/uhr',
  'lautstaerke = /system/lautstaerke',
  'akku = /system/akku',
  'bildschirm = /system/bildschirm',
  'tastatur = /system/tastatur',
  'maus = /system/maus',
  'wlan = /system/wlan',
  'mail = /programme/mail (aus)',
  'browser = /programme/browser (aus)',
  'musik = /programme/musik (aus)',
  'zeitung-layout = /programme/zeitung-layout (aus)',
  'textedit = /programme/textedit (aus)',
  'kalender = /programme/kalender (aus)',
  'fotos = /programme/fotos (aus)',
  'rechner = /programme/rechner (aus)',
  'systemhelper = /home/ag/.skingen/systemhelper (an)',
  'backup = /system/backup (Sonntag)',
  '# Ende der Liste',
].map((text) => line(text));

/** Dateibaum des ag-pc. Wurzel `/`, Home der AG `/home/ag`. */
export const AGPC_ROOT: FsNode = dir('', [
  dir('home', [
    dir('ag', [
      dir('Dokumente', [
        dir('AG-Orga', [
          file('Probleme.txt', [
            line('Notizen von Frau Demir'),
            line('Seit Dienstag ist der Laptop total langsam und der Lüfter laut.', ['seit-dienstag', 'Seit Dienstag']),
            line('Ständig gehen „Gratis-Skins!“-Fenster auf.'),
            line('Jonas hat am Dienstag SkinGen PRO installiert, es klang harmlos.', ['skingen-pro', 'SkinGen PRO']),
            line('Bitte nichts löschen, ohne mich zu fragen!'),
          ]),
          file('Termine.txt', [
            line('Redaktionsschluss Freitag', ['redaktionsschluss', 'Redaktionsschluss Freitag']),
            line('Treffen jeden Mittwoch um 14 Uhr'),
            line('Fotos vom Schulfest sortieren'),
          ]),
        ]),
        dir('Artikel', [
          file('Entwurf-Schulfest.txt', [line('Das Schulfest war ein voller Erfolg.'), line('Am meisten los war beim Kuchenstand.')]),
        ]),
        dir('Fotos', [file('liesmich.txt', [line('Die Fotos liegen auf dem Schul-Server, nicht hier.')])]),
      ]),
      dir('Downloads', [file('SkinGen_PRO_Setup.txt', [line('Installer – leer.'), line('Das Programm hat sich nach der Installation woanders abgelegt.')])]),
      dir('.skingen', [
        file('config.txt', [
          line('SkinGen PRO – Einstellungen'),
          line('Tarnname: systemhelper', ['systemhelper', 'systemhelper']),
          line('Pfad: ~/.skingen', ['skingen-pfad', '~/.skingen']),
          line('Start: automatisch'),
        ]),
        file('log.txt', [
          line('3 Logins gemerkt', ['logins', '3 Logins gemerkt']),
          line('Ablage: /home/lena/privat/skingen-kopie'),
          line('Senden: fehlgeschlagen (Server antwortet nicht)'),
        ]),
      ]),
      dir('.einstellungen', [
        file('farben.txt', [line('Hintergrund: blau'), line('Schrift: groß'), line('Mauszeiger: normal')]),
        file('autostart.txt', AUTOSTART),
      ]),
    ]),
    dir('lena', [
      dir(
        'privat',
        [
          dir('skingen-kopie', [
            file('logins.txt', [
              line('Kopie von SkinGen PRO'),
              line('konto: ag-zeitung    passwort: ●●●●●●●●'),
              line('konto: lena-k        passwort: ●●●●●●'),
              line('konto: zeitung-mail  passwort: ●●●●●●●'),
              line('Senden: fehlgeschlagen (Server antwortet nicht)'),
            ]),
          ]),
        ],
        true,
      ),
    ]),
    dir('jonas', [], true),
  ]),
]);

/**
 * Prozesstabelle (Obermenge mit fester PID). CPU-Werte (Teamentscheidung): Summe 91 % mit, 8 % ohne Schummel-Programm;
 * Prozesse, die erst ab admin oder root sichtbar sind, brauchen 0 %, damit `ps` in jedem Stil die Anzeige ergibt. Der Stil bestimmt nur, welche Zeilen `ps` zeigt (user 6, admin 10, root 12),
 * damit ein Stilwechsel mitten im Rätsel nichts verschiebt.
 */
export const AGPC_PROCESSES: ProcessDef[] = [
  { id: 'system', pid: 1, name: 'system', cpu: 2, path: '/system', minStyle: 'user', kind: 'protected', reason: 'term.kill.reason.system' },
  { id: 'desktop', pid: 117, name: 'desktop', cpu: 2, path: '/system', minStyle: 'user', kind: 'protected', reason: 'term.kill.reason.desktop' },
  { id: 'browser', pid: 245, name: 'browser', cpu: 2, path: '/programme', minStyle: 'user', kind: 'harmless' },
  { id: 'musik', pid: 311, name: 'musik', cpu: 1, path: '/programme', minStyle: 'user', kind: 'harmless' },
  { id: 'zeitung-layout', pid: 820, name: 'zeitung-layout', cpu: 1, path: '/programme', minStyle: 'user', kind: 'harmless' },
  { id: 'skingen', pid: 3170, name: 'systemhelper', cpu: 83, path: '/home/ag/.skingen', minStyle: 'user', kind: 'target' },
  { id: 'mail', pid: 230, name: 'mail', cpu: 0, path: '/programme', minStyle: 'admin', kind: 'harmless' },
  { id: 'systemhelper', pid: 402, name: 'systemhelper', cpu: 0, path: '/system', minStyle: 'admin', kind: 'protected', reason: 'term.kill.reason.systemhelper' },
  { id: 'textedit', pid: 418, name: 'textedit', cpu: 0, path: '/programme', minStyle: 'admin', kind: 'harmless' },
  { id: 'netzwerk', pid: 512, name: 'netzwerk', cpu: 0, path: '/system', minStyle: 'admin', kind: 'protected' },
  { id: 'updater', pid: 503, name: 'updater', cpu: 0, path: '/system', minStyle: 'root', kind: 'protected' },
  { id: 'drucker', pid: 903, name: 'drucker', cpu: 0, path: '/system', minStyle: 'root', kind: 'protected' },
];

export const AGPC: HostDef = {
  id: 'ag-pc',
  home: '/home/ag',
  // Konto und Gruß nach der Anmeldung (remote-login): Gerät, Besitzer:in und wer die Fernwartung erlaubt hat.
  account: 'ag',
  greeting: ['login.greet.ag-pc.1', 'login.greet.ag-pc.2'],
  root: AGPC_ROOT,
  processes: AGPC_PROCESSES,
};

/** Alle Rechner, mit denen sich das Terminal verbinden kann (Mission 2: ag-pc, Mission 3: kiste-pc, Mission 6: test-handy). */
export const HOSTS: Record<HostId, HostDef> = { 'ag-pc': AGPC, 'kiste-pc': KISTE_PC, 'test-handy': TEST_HANDY };

/** Wichtige Pfade der Mission (Story, Hinweise, Bericht). */
export const AGPC_PATHS = {
  probleme: '/home/ag/Dokumente/AG-Orga/Probleme.txt',
  config: '/home/ag/.skingen/config.txt',
  log: '/home/ag/.skingen/log.txt',
  autostart: '/home/ag/.einstellungen/autostart.txt',
  kopie: '/home/lena/privat/skingen-kopie',
  logins: '/home/lena/privat/skingen-kopie/logins.txt',
} as const;
