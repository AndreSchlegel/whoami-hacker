import type { InboxMailDef, MailboxDef } from '../../engine/types';

/**
 * Das Postfach der Kiste (Mission 4, design.md D5/R3). Feste IDs, sichtbar ab Stil (user 3 Mails mit 2 Phishing,
 * admin 6 mit 3, root 7 mit 4). Alle Absender:innen und Linkziele enden auf `.example` oder `.test`; der Anbieter
 * „Netzwelle“ ist erfunden, es gibt keine echten Marken. Jede Mail hat höchstens 25 Wörter (Betreff und Text).
 * `signs` und `spots` nennen alle Warnzeichen, die zutreffen; jede Phishing-Mail hat mindestens ein starkes (nicht nur Druck).
 */
const MAILS: InboxMailDef[] = [
  {
    id: 'rechnung',
    fromName: 'Netzwelle Kundenservice',
    fromAddress: 'rechnung@netzwelle.example',
    subject: 'Ihre Rechnung Dezember',
    body: 'Sie liegt in Ihrem Kundenkonto.',
    phishing: false,
    minStyle: 'user',
    reason: 'Die Adresse gehört zu Netzwelle, es gibt keinen Druck und nichts einzugeben.',
    signs: [],
  },
  {
    id: 'speicher',
    fromName: 'Netzwelle Sicherheit',
    fromAddress: 'sicherheit@netzwelle-konto.example',
    subject: 'Ihr Webspeicher wird in 24 Stunden gelöscht!',
    body: 'Melden Sie sich sofort an, sonst ist alles weg. Ihr neues Backup hängt an.',
    link: { text: 'netzwelle.example/login', target: 'netzwelle-login.test/kiste' },
    attachment: 'webseite-backup-neu.kiste',
    phishing: true,
    minStyle: 'user',
    signs: ['absender', 'link', 'druck', 'daten'],
    spots: [
      { sign: 'absender', find: ['netzwelle-konto.example'], note: 'echt wäre netzwelle.example' },
      { sign: 'link', find: ['netzwelle.example/login', 'netzwelle-login.test/kiste'], note: 'führt woanders hin' },
      { sign: 'druck', find: ['in 24 Stunden gelöscht!'] },
      // Anmelden heißt: das Passwort eingeben.
      { sign: 'daten', find: ['Melden Sie sich sofort an'] },
    ],
  },
  {
    id: 'gewinn',
    fromName: 'Kiste Fanclub',
    fromAddress: 'gewinn@kiste-fans.test',
    subject: 'Glückwunsch! Gratis-Konzertkarten, nur heute',
    body: 'Schicken Sie uns das Passwort Ihres Postfachs, dann reservieren wir.',
    phishing: true,
    minStyle: 'user',
    signs: ['absender', 'druck', 'daten'],
    spots: [
      { sign: 'absender', find: ['kiste-fans.test'], note: 'gehört nicht zur Kiste' },
      { sign: 'druck', find: ['Gratis-Konzertkarten, nur heute'] },
      { sign: 'daten', find: ['das Passwort Ihres Postfachs'] },
    ],
  },
  {
    id: 'turnier',
    fromName: 'Sevgi Arslan',
    fromAddress: 's.arslan@post.example',
    subject: 'Anmeldung zum Kicker-Turnier',
    body: 'Hallo Herr Okafor, wir spielen zu zweit.',
    phishing: false,
    minStyle: 'admin',
    reason: 'Eine persönliche Anmeldung, ohne Link und ohne Frage nach Daten.',
    signs: [],
  },
  {
    id: 'uebung',
    fromName: 'Stadt, Jugendamt',
    fromAddress: 'jugend@stadt.example',
    subject: 'Erinnerung: Brandschutz-Übung morgen 10 Uhr',
    body: 'Bitte denken Sie daran.',
    phishing: false,
    minStyle: 'admin',
    reason: 'Dringend, aber die Adresse passt zur Stadt, und niemand will Daten von dir: Druck allein macht noch kein Phishing.',
    signs: ['druck'],
  },
  {
    id: 'chef',
    fromName: 'Herr Okafor',
    fromAddress: 'okafor.kiste@mail-sofort.test',
    subject: 'Schnell: Bitte 5 Gutscheinkarten kaufen',
    body: 'Ich bin in einer Besprechung. Kauf sie sofort und schick mir die Codes.',
    phishing: true,
    minStyle: 'admin',
    signs: ['absender', 'druck', 'daten'],
    spots: [
      { sign: 'absender', find: ['mail-sofort.test'], note: 'echt wäre kiste.example' },
      { sign: 'druck', find: ['Kauf sie sofort'] },
      { sign: 'daten', find: ['schick mir die Codes'] },
    ],
  },
  {
    id: 'doppel',
    fromName: 'Die Kiste',
    fromAddress: 'info@klste.example',
    subject: 'Neues Passwort für alle Mitglieder',
    body: 'Wegen eines Updates braucht jedes Mitglied ein neues Passwort. Tragen Sie Ihr altes hier ein.',
    link: { text: 'kiste.example/passwort', target: 'klste.example/passwort' },
    phishing: true,
    minStyle: 'root',
    signs: ['absender', 'link', 'daten'],
    spots: [
      { sign: 'absender', find: ['klste.example'], note: 'klste statt kiste' },
      { sign: 'link', find: ['kiste.example/passwort', 'klste.example/passwort'], note: 'führt woanders hin' },
      { sign: 'daten', find: ['Tragen Sie Ihr altes hier ein'] },
    ],
  },
];

/** Das Postfach der Kiste: erscheint als App auf dem kiste-pc (Fernwartung) erst mit dem Flag `m4.postfach` (Beat `m4-postfach`). */
export const KISTE_INBOX: MailboxDef = {
  id: 'kiste',
  address: 'info@kiste.example',
  flag: 'm4.postfach',
  mails: MAILS,
};

const BY_ID = new Map(MAILS.map((m) => [m.id, m]));

/** Mail im Postfach der Kiste zu einer ID (nur eigene Einträge, kein `__proto__`). */
export const inboxMailById = (id: string): InboxMailDef | undefined => BY_ID.get(id);

/** IDs aller Mails im Postfach der Kiste (Ladeprüfung). */
export const INBOX_IDS: readonly string[] = MAILS.map((m) => m.id);
