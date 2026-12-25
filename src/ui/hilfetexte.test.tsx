/**
 * Schutztexte Wort für Wort. Eine falsche Nummer oder ein gestrichener Rat fiel vorher keinem Test auf (Mutationstest vom
 * 22.12.2026). Wer hier etwas ändert, prüft es vorher an der Seite des Anbieters und setzt `HELP_CHECKED_ON` neu.
 */
import { render, screen } from '@testing-library/react';
import { HELP, HELP_NOBODY, HELP_OFFERS } from '../content/de/help';
import { BILDER_REGEL_ABSAETZE, BILDER_REGEL_KURZ, HILFE_ERKLAERT, HILFE_KURZ, HILFE_ZEILE } from '../content/de/schutz';
import { PersonalHelp } from './PersonalHelp';

const OFFERS = [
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
const TEXTS = {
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

it('Nummern, Zeiten und Notruf', () => {
  expect(HILFE_KURZ).toBe('116 111: Montag bis Samstag 14 bis 20 Uhr. krisenchat.de: rund um die Uhr. Bei Gefahr: 110.');
  expect(HILFE_ZEILE).toBe('Hilfe: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Sonst: krisenchat.de, rund um die Uhr.');
  expect(HELP_OFFERS).toEqual(OFFERS);
  expect(HILFE_ERKLAERT).toBe('Kostenlos reden: Nummer gegen Kummer, Telefon 116 111, Montag bis Samstag 14 bis 20 Uhr. Kostenlos schreiben: krisenchat.de, rund um die Uhr. Bei Gefahr: Polizei, Telefon 110.');
});

it('Bilderregel', () => {
  expect(BILDER_REGEL_ABSAETZE).toEqual([
    'Ausnahme: Bilder, auf denen jemand nackt oder fast nackt ist. Mach davon keinen Screenshot. Speichere nichts, zeig es nicht herum und schick es niemandem, auch nicht als Beweis an Eltern, Schule oder Beratung. Das kann verboten sein, auch wenn du nur helfen willst. Lass das Gerät, wie es ist. Hol sofort eine erwachsene Person dazu, der du vertraust, und erzähl ihr, was passiert ist. Fragt dann zusammen die Polizei.',
    'Hast du so ein Bild bekommen oder eins von dir geschickt? Du bekommst Hilfe. Du bist nicht schuld und musst nichts allein aufräumen.',
    'Hast du so ein Bild von jemand anderem weitergeschickt? Hör damit auf und hol dir auch Hilfe.',
  ]);
  expect(BILDER_REGEL_KURZ).toBe('Ausnahme: Bilder, auf denen jemand nackt oder fast nackt ist. Mach keinen Screenshot, speichere nichts, zeig sie nicht herum und schick sie niemandem, auch nicht als Beweis. Hol sofort eine erwachsene Person dazu und fragt zusammen die Polizei.');
});

it('„Hilfe für dich“: Wortlaut, und jeder Absatz wird angezeigt', () => {
  expect(HELP).toEqual(TEXTS);
  render(<PersonalHelp onClose={() => {}} />);
  const shown = screen.getByRole('dialog').textContent!;
  for (const p of [TEXTS.danger, TEXTS.trust, TEXTS.threat, TEXTS.begin]) expect(shown).toContain(`${p.lead} ${p.text}`);
  for (const t of [TEXTS.offers, TEXTS.busy, TEXTS.trace]) expect(shown).toContain(t);
  for (const o of OFFERS) expect(shown).toContain([o.name, o.contact, o.hours, o.note].filter(Boolean).join(' '));
});

it('„Niemand da zum Reden?“: Wortlaut', () => {
  expect(HELP_NOBODY).toEqual({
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
  });
});
