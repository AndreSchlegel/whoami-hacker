import type { DeviceDef, FileLine, FsNode, HostDef, NetDef, ProcessDef } from '../../engine/types';
import { DOWNLOADS_DIR, UEBERGABE_DIR } from './uebergabe';

/**
 * Der Büro-Laptop „kiste-pc“ des Jugendtreffs „Die Kiste“ aus Mission 3 (design.md D6) und das Netz, das man von dort
 * aus sieht. Netz, Adressen und Lösungen sind in allen Stilen gleich; der Stil bestimmt nur, welche Geräte Listen und
 * Karte zeigen (`minStyle`). Alle Adressen stammen aus reservierten Bereichen (privat `10.0.0.0/24`, Dokumentation
 * `192.0.2.0/24` und `198.51.100.0/24`), alle Namen mit Punkt enden auf `.example`. Gerätenamen sind ASCII.
 * Der Anbieter „Netzwelle“ ist erfunden; es gibt keine echten Marken.
 */

const line = (text: string, ...marks: Array<[clue: string, mark: string]>): FileLine =>
  marks.length ? { text, marks: marks.map(([clue, mark]) => ({ clue, mark })) } : { text };
const file = (name: string, lines: FileLine[]): FsNode => ({ name, lines });
const dir = (name: string, children: FsNode[]): FsNode => ({ name, children });

/** Wichtige Adressen und IDs der Mission (Story, Hinweise, Bericht, Missionsauswahl). */
export const KISTE = {
  self: 'self',
  router: 'router',
  target: 'cam',
  deadDns: 'alt-dns',
  providerDns: 'isp-dns',
  web: 'web',
  webName: 'kiste.example',
  targetIp: '10.0.0.66',
  deadDnsIp: '10.0.0.53',
  providerDnsIp: '192.0.2.53',
  routerIp: '10.0.0.1',
} as const;

/** Hinweis-ID der Pinnwand-Karte, die das Markieren der Kamera anlegt (Quelle „Netzwerkkarte“). */
export const FLAG_CLUE = 'cam-port23';

/** Hinweis-ID der sammelbaren Router-Zeile „Büro und Gäste gemeinsam“. */
export const SHARED_NET_CLUE = 'gemeinsam';

/** Ab diesem Flag (Beat `m3-dns`) darf die DNS-Einstellung geändert werden, im Terminal und in der Karte. */
export const DNS_CHANGE_FLAG = 'm3.dns.open';

/**
 * Geräte (Obermenge mit festen IDs und IPs, design.md D6). Positionen in Prozent: Internet oben, Router in der Mitte,
 * Treff-Geräte links, Gäste rechts, das eigene Gerät unter dem Router, der abgebaute DNS-Server unten, seitlich versetzt:
 * Seine Linie darf nicht durch das eigene Gerät laufen (Gremium, Lernen 1).
 */
/**
 * Positionen in Prozent der Kartenfläche (D2): drei Spalten (Treff links, Router/eigenes Gerät Mitte, Gäste rechts)
 * bei x = 17/50/83, Internet in zwei Reihen oben. Alles liegt in 10–90 %; ein Test prüft Mindestabstände.
 */
export const KISTE_DEVICES: DeviceDef[] = [
  { id: 'self', name: 'kiste-pc', ip: '10.0.0.23', kind: 'self', icon: 'laptop', minStyle: 'user', ports: [], ms: 0, parent: 'router', pos: { x: 50, y: 60 }, flagReason: 'map.reason.self' },
  {
    id: 'router',
    name: 'kiste-router',
    ip: '10.0.0.1',
    kind: 'router',
    icon: 'router',
    minStyle: 'user',
    ports: [
      { port: 53, service: 'dns', meaning: 'port.router.53' },
      { port: 80, service: 'http', meaning: 'port.router.80' },
    ],
    ms: 2,
    pos: { x: 50, y: 36 },
    flagReason: 'map.reason.router',
  },
  {
    id: 'drucker',
    name: 'drucker-buero',
    ip: '10.0.0.31',
    kind: 'treff',
    icon: 'printer',
    minStyle: 'user',
    ports: [
      { port: 80, service: 'http', meaning: 'port.drucker.80' },
      { port: 631, service: 'ipp', meaning: 'port.631' },
    ],
    ms: 3,
    parent: 'router',
    pos: { x: 17, y: 36 },
    flagReason: 'map.reason.drucker',
  },
  {
    id: 'musikbox',
    name: 'musikbox',
    ip: '10.0.0.42',
    kind: 'treff',
    icon: 'speaker',
    minStyle: 'user',
    ports: [{ port: 80, service: 'http', meaning: 'port.web.80' }],
    ms: 3,
    parent: 'router',
    pos: { x: 17, y: 45 },
    flagReason: 'map.reason.web',
  },
  {
    id: 'cam',
    name: 'cam-werkstatt',
    ip: '10.0.0.66',
    kind: 'treff',
    icon: 'camera',
    minStyle: 'user',
    ports: [
      { port: 80, service: 'http', meaning: 'port.cam.80' },
      { port: 23, service: 'telnet', meaning: 'port.23', risky: true },
    ],
    target: true,
    ms: 4,
    parent: 'router',
    pos: { x: 17, y: 54 },
  },
  {
    id: 'beamer',
    name: 'beamer-saal',
    ip: '10.0.0.35',
    kind: 'treff',
    icon: 'projector',
    minStyle: 'admin',
    ports: [{ port: 80, service: 'http', meaning: 'port.web.80' }],
    ms: 3,
    parent: 'router',
    pos: { x: 17, y: 63 },
    flagReason: 'map.reason.web',
  },
  { id: 'theke', name: 'tablet-theke', ip: '10.0.0.47', kind: 'treff', icon: 'tablet', minStyle: 'admin', ports: [], ms: 5, parent: 'router', pos: { x: 17, y: 72 }, flagReason: 'map.reason.none' },
  {
    id: 'nas',
    name: 'nas-fotos',
    ip: '10.0.0.50',
    kind: 'treff',
    icon: 'drive',
    minStyle: 'root',
    ports: [
      { port: 22, service: 'ssh', meaning: 'port.22' },
      { port: 445, service: 'smb', meaning: 'port.445' },
    ],
    ms: 2,
    parent: 'router',
    pos: { x: 17, y: 81 },
    flagReason: 'map.reason.nas',
  },
  {
    id: 'steckdose',
    name: 'steckdose-kicker',
    ip: '10.0.0.71',
    kind: 'treff',
    icon: 'socket',
    minStyle: 'root',
    ports: [{ port: 80, service: 'http', meaning: 'port.web.80' }],
    ms: 6,
    parent: 'router',
    pos: { x: 17, y: 90 },
    flagReason: 'map.reason.web',
  },
  { id: 'g-mia', name: 'Handy-von-Mia', ip: '10.0.0.101', kind: 'guest', icon: 'phone', minStyle: 'user', ports: [], ms: 5, parent: 'router', pos: { x: 83, y: 36 } },
  { id: 'g-ben', name: 'Konsole-Ben', ip: '10.0.0.102', kind: 'guest', icon: 'console', minStyle: 'user', ports: [], ms: 5, parent: 'router', pos: { x: 83, y: 48 } },
  { id: 'g-emre', name: 'Tablet-Emre', ip: '10.0.0.103', kind: 'guest', icon: 'tablet', minStyle: 'admin', ports: [], ms: 5, parent: 'router', pos: { x: 83, y: 60 } },
  { id: 'g-sophie', name: 'Laptop-Sophie-K', ip: '10.0.0.104', kind: 'guest', icon: 'laptop', minStyle: 'root', ports: [], ms: 5, parent: 'router', pos: { x: 83, y: 72 } },
  { id: 'alt-dns', name: 'dns-technik-ag', ip: '10.0.0.53', kind: 'ghost', icon: 'server', minStyle: 'user', ports: [], down: true, ms: 0, parent: 'router', pos: { x: 72, y: 84 } },
  { id: 'isp-gw', name: 'gw.anbieter.example', ip: '192.0.2.1', kind: 'internet', icon: 'router', minStyle: 'user', ports: [], ms: 9, parent: 'router', route: ['router', 'isp-gw'], pos: { x: 50, y: 10 } },
  {
    id: 'isp-dns',
    name: 'dns.anbieter.example',
    ip: '192.0.2.53',
    kind: 'internet',
    icon: 'server',
    minStyle: 'user',
    ports: [],
    ms: 11,
    parent: 'isp-gw',
    route: ['router', 'isp-gw', 'isp-dns'],
    pos: { x: 17, y: 10 },
  },
  {
    id: 'old-dns',
    name: 'dns-alt.anbieter.example',
    ip: '198.51.100.53',
    kind: 'internet',
    icon: 'server',
    minStyle: 'root',
    ports: [],
    down: true,
    ms: 0,
    parent: 'isp-gw',
    route: ['router', 'isp-gw', 'old-dns'],
    pos: { x: 17, y: 22 },
  },
  {
    id: 'knoten',
    name: 'knoten-7.netz.example',
    ip: '198.51.100.9',
    kind: 'internet',
    icon: 'router',
    minStyle: 'user',
    ports: [],
    ms: 14,
    parent: 'isp-gw',
    route: ['router', 'isp-gw', 'knoten'],
    pos: { x: 83, y: 10 },
  },
  {
    id: 'web',
    name: 'kiste.example',
    ip: '198.51.100.20',
    kind: 'internet',
    icon: 'server',
    minStyle: 'user',
    ports: [],
    ms: 18,
    parent: 'knoten',
    route: ['router', 'isp-gw', 'knoten', 'web'],
    pos: { x: 83, y: 22 },
  },
];

export const KISTE_NET: NetDef = {
  cidr: '10.0.0.0/24',
  devices: KISTE_DEVICES,
  routerId: 'router',
  selfId: 'self',
  dnsServers: { 'alt-dns': { works: false }, 'isp-dns': { works: true }, 'old-dns': { works: false } },
  initialDns: 'alt-dns',
  providerDns: 'isp-dns',
  providerDnsStyles: ['user', 'admin'],
  // Erfunden; verraten nur Allgemeines (Familienname, Stockwerk, Praxis), nie eine Adresse (D11).
  wlans: ['Kiste-WLAN', 'Familie-Hoffmann-3OG', 'Praxis-Dr-Kaya-Gast'],
  webId: 'web',
  dnsChangeFlag: DNS_CHANGE_FLAG,
};

/** Wochenprogramm als Kacheln der Webseite kiste.example (Bilder in `ui/art/Kiste.tsx`). */
export const KISTE_WOCHE = [
  { day: 'Montag', what: 'Kicker-Turnier', icon: 'kicker' },
  { day: 'Dienstag', what: 'Robotik', icon: 'robotik' },
  { day: 'Mittwoch', what: 'Musik-Werkstatt', icon: 'musik' },
  { day: 'Freitag', what: 'Filmabend', icon: 'film' },
] as const;
export type KisteWochenBild = (typeof KISTE_WOCHE)[number]['icon'];

/** Dasselbe Programm als Zeilen: Datei auf dem kiste-pc. */
export const KISTE_PROGRAMM = KISTE_WOCHE.map((w) => `${w.day}: ${w.what}`);

/** Dateibaum des kiste-pc (D6): ASCII-Namen, Lösungsdateien höchstens fünf Zeilen. */
export const KISTE_ROOT: FsNode = dir('', [
  dir('home', [
    dir('kiste', [
      // Lösungen aus Mission 3 (DNS): nur sichtbar, wer Mission 3 angenommen hat; beim Direkteinstieg in Mission 4 nicht
      // (Review M4, S5). Mission 3 verbindet erst mit diesem Flag, also fehlt dort nichts.
      { ...dir('Notizen', [
        file('anbieter.txt', [
          line('Internet-Anbieter: Netzwelle'),
          line('DNS-Server des Anbieters: 192.0.2.53', ['anbieter-dns', '192.0.2.53']),
          line('Alter Vertrag: 198.51.100.53 ist abgeschaltet.'),
        ]),
        file('technik-ag.txt', [
          line('Die Technik-AG hat im Sommer aufgehört.'),
          line('Den Mini-Rechner 10.0.0.53 (DNS) hat sie mitgenommen.', ['dns-abgebaut', '10.0.0.53']),
        ]),
      ]), flag: 'mail.action:kiste-anfrage' },
      dir('Dokumente', [
        file('Programm.txt', KISTE_PROGRAMM.map((t) => line(t))),
      ]),
      // Mission 4: erst mit dem Auftrag sichtbar (Flag), vorher gibt es sie für Terminal und Apps nicht.
      UEBERGABE_DIR,
      DOWNLOADS_DIR,
    ]),
  ]),
]);

/** Zwei harmlose Prozesse (Mission 3 braucht `ps` nicht, die Tabelle ist nur der Vollständigkeit halber da). */
const KISTE_PROCESSES: ProcessDef[] = [
  { id: 'system', pid: 1, name: 'system', cpu: 2, path: '/system', minStyle: 'user', kind: 'protected', reason: 'term.kill.reason.system' },
  { id: 'browser', pid: 210, name: 'browser', cpu: 1, path: '/programme', minStyle: 'user', kind: 'harmless' },
];

export const KISTE_PC: HostDef = {
  id: 'kiste-pc',
  home: '/home/kiste',
  // Konto und Gruß nach der Anmeldung (remote-login): Gerät, Besitzer:in und wer die Fernwartung erlaubt hat.
  account: 'kiste',
  greeting: ['login.greet.kiste-pc.1', 'login.greet.kiste-pc.2'],
  root: KISTE_ROOT,
  processes: KISTE_PROCESSES,
  net: KISTE_NET,
};

export const KISTE_PATHS = {
  anbieter: '/home/kiste/Notizen/anbieter.txt',
  technik: '/home/kiste/Notizen/technik-ag.txt',
  programm: '/home/kiste/Dokumente/Programm.txt',
} as const;

/** Lösungsdaten von Mission 3 (Missionsauswahl, Spoiler-Test im Lexikon), aus den Inhalten abgeleitet. */
export const KISTE_SOLUTION_MARKERS: string[] = [
  KISTE.deadDnsIp,
  KISTE.providerDnsIp,
  KISTE_DEVICES.find((d) => d.target)!.name,
  'router dns',
  KISTE.targetIp,
];
