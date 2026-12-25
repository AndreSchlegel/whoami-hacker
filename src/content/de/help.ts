/**
 * „Hilfe für dich“ (Capability `personal-help`, prepare-social-missionen D5): ein Text für alle Stile, Missionen und
 * Spielstände. Adressen sind reiner Text, keine Links. Höchstens 250 Wörter (Test). Pflege alle sechs Monate und vor
 * jeder Veröffentlichung: `docs/ENZYKLOPAEDIE-PFLEGE.md`.
 */
export interface HelpOffer {
  id: string;
  name: string;
  contact: string;
  hours: string;
  note: string;
}

/** Datum der letzten Prüfung an den Seiten der Anbieter (ISO). */
export const HELP_CHECKED_ON = '2026-12-22';

/** „Anonym“ steht nur dort, wo es belegt und auch für den genannten Weg gemeint ist: bei der Nummer gegen Kummer. */
export const HELP_OFFERS: readonly HelpOffer[] = [
  {
    id: 'kummer',
    name: 'Nummer gegen Kummer:',
    contact: '116 111, anonym,',
    hours: 'Montag bis Samstag 14 bis 20 Uhr.',
    note: 'Chat und Mail: nummergegenkummer.de, mit erfundenem Namen',
  },
  { id: 'krisenchat', name: 'krisenchat.de:', contact: 'Chat', hours: 'rund um die Uhr,', note: 'für alle unter 25' },
  { id: 'juuuport', name: 'juuuport.de/beratung:', contact: '', hours: 'Antwort innerhalb von zwei Tagen', note: '' },
  {
    id: 'missbrauch',
    name: 'Hilfe-Telefon Sexueller Missbrauch:',
    contact: '0800 22 55 530,',
    hours: 'Montag, Mittwoch, Freitag 9 bis 14 Uhr, Dienstag und Donnerstag 15 bis 20 Uhr.',
    note: 'Nicht an Feiertagen, am 24. und 31. Dezember',
  },
];

export const HELP = {
  title: 'Hilfe für dich',
  danger: { lead: 'Bist du in Gefahr oder geht es dir sehr schlecht?', text: 'Hol sofort jemanden dazu oder ruf an: 110 (Polizei) oder 112 (Rettung).' },
  trust: {
    lead: 'Macht dir etwas im Netz Angst oder Stress?',
    text: 'Sag es jemandem, dem du vertraust: aus der Familie, der Schule, dem Verein oder woanders. Hilft die Person nicht, sag es der nächsten, bis dir jemand hilft. Macht dir genau so eine Person Angst oder will sie, dass du schweigst? Dann sag es jemand anderem, zum Beispiel in der Schule oder unten am Telefon. Du bist nicht schuld.',
  },
  threat: { lead: 'Droht dir jemand mit Bildern?', text: 'Du bist nicht schuld. Zahl nichts, schick nichts mehr und hol sofort Hilfe. Das passiert vielen, und es gibt einen Weg heraus.' },
  begin: { lead: 'Ein Anfang kann sein:', text: '„Mir ist etwas passiert, und ich weiß nicht weiter.“' },
  offers: 'Kostenlos mit jemandem reden oder schreiben, auch ohne deine Eltern:',
  busy: 'Ist besetzt? Das liegt nicht an dir. Versuch es noch mal oder schreib an krisenchat.de.',
  trace: 'Das Spiel speichert nicht, dass du hier warst. Dein Browser merkt sich aber Webseiten, die du öffnest. Nimm im Zweifel ein anderes Gerät.',
};

/**
 * Aufklappbar unter dem Frage-Feld im Chat: Wohin, wenn keine Vertrauensperson da ist? Erklärt, was hinter den Nummern
 * steckt. Angaben am 25.12.2026 auf nummergegenkummer.de und krisenchat.de geprüft.
 */
export const HELP_NOBODY = {
  lead: 'Hier helfen dir echte Menschen. Sie gehören nicht zum Spiel. Du kannst über alles reden: Streit, Angst, Mobbing oder etwas aus dem Netz. Nichts ist zu klein.',
  ways: [
    {
      id: 'reden',
      title: 'Reden: Telefon 116 111',
      text: 'Das ist die „Nummer gegen Kummer“ für Kinder und Jugendliche. Jemand hört dir zu und überlegt mit dir. Du musst deinen Namen nicht sagen. Der Anruf ist kostenlos und steht nicht auf der Telefonrechnung. Montag bis Samstag, 14 bis 20 Uhr.',
    },
    {
      id: 'schreiben',
      title: 'Schreiben: krisenchat.de',
      text: 'Das ist eine Internetseite mit einem Chat. Dort antworten dir ausgebildete Menschen, kein Programm. Tag und Nacht, kostenlos, für alle unter 25.',
    },
    {
      id: 'gefahr',
      title: 'Gefahr: Telefon 110 oder 112',
      text: 'Ist jemand jetzt in Gefahr? Ruf sofort an. 110 ist die Polizei, 112 ist der Rettungsdienst und die Feuerwehr. Beide sind Tag und Nacht da und kosten nichts.',
    },
  ],
} as const;
