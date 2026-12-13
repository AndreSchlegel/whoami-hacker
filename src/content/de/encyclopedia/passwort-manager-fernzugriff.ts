import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Passwort-Manager und Fernzugriff“ (remote-login, design.md D15). Ohne Produktnamen. */
export const passwortManagerFernzugriff: EncyclopediaArticle = {
  id: 'passwort-manager-fernzugriff',
  title: 'Passwort-Manager und Fernzugriff',
  block: 'krypto',
  keywords: ['Passwort-Manager', 'Fernwartung', 'Fernzugriff', 'Zugang teilen', 'Anmelden', 'Abmelden', 'Support-Betrug'],
  core: 'Zugänge teilt man im Passwort-Manager, nicht im Chat, und nur für einen Auftrag.',
  short:
    'Ein Passwort-Manager ist ein Tresor für deine Passwörter. Er merkt sich für jedes Konto ein eigenes, starkes Passwort. Du musst dir nur noch ein einziges Hauptpasswort merken. Viele Passwort-Manager können einen Zugang auch teilen. Dann kann eine andere Person sich anmelden, ohne das Passwort zu sehen. Das ist sicherer als ein Passwort in einer Mail oder im Chat. Nachrichten können nämlich mitgelesen oder weitergeleitet werden. Fernwartung heißt: Jemand arbeitet von weit weg an einem fremden Gerät. Das ist nur mit Erlaubnis in Ordnung. Wer sich ohne Erlaubnis anmeldet, macht sich strafbar. Nach der Arbeit meldet man sich ab. Dann endet auch die Freigabe.',
  deep:
    'Beim Teilen bekommt die andere Person kein Passwort zum Abschreiben, sondern nur das Recht, es einzusetzen. Die Besitzerin oder der Besitzer kann die Freigabe jederzeit beenden. Ein guter Passwort-Manager zeigt außerdem, wer wann welchen Zugang benutzt hat.\n\nFernzugriff ist praktisch, etwa wenn Fachleute einen Laptop reparieren, ohne hinzufahren. Betrüger:innen nutzen das aus. Sie rufen an, geben sich als Support einer bekannten Firma aus und wollen, dass du ein Fernwartungsprogramm installierst. Echte Firmen rufen nicht unaufgefordert an.\n\nIn Deutschland ist es nach § 202a des Strafgesetzbuchs strafbar, sich ohne Berechtigung Zugang zu geschützten Daten zu verschaffen. Ein Passwort zu raten oder auszuprobieren gehört dazu.',
  realLife: [
    'Schick Passwörter nie per Mail, Chat oder Sprachnachricht.',
    'Richte einen Passwort-Manager zusammen mit einer erwachsenen Person ein, der du vertraust.',
    'Ruft jemand an und will auf deinen Computer zugreifen? Leg auf und sag einer erwachsenen Person Bescheid.',
    'Melde dich an fremden Geräten nach der Arbeit immer ab.',
  ],
  links: [
    {
      url: 'https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Accountschutz/Sichere-Passwoerter-erstellen/Passwort-Manager/passwort-manager_node.html',
      label: 'Passwort-Manager',
      source: 'BSI',
      audience: 'jugendliche',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Kennwortverwaltung',
      label: 'Kennwortverwaltung',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://www.gesetze-im-internet.de/stgb/__202a.html',
      label: '§ 202a StGB – Ausspähen von Daten',
      source: 'Gesetze im Internet',
      audience: 'erwachsene',
      checkedAt: '2026-12-13',
    },
  ],
  handbook: ['passwort-manager', 'passwoerter'],
};
