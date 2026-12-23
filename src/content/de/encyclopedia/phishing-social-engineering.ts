import type { EncyclopediaArticle } from './types';
import { HILFE_ZEILE } from '../schutz';

/** Lexikon-Artikel „Phishing und Social Engineering“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/phishing-social-engineering.md). */
export const phishingSocialEngineering: EncyclopediaArticle = {
  id: 'phishing-social-engineering',
  title: 'Phishing und Social Engineering',
  block: 'krypto',
  keywords: [
    'Phishing',
    'Social Engineering',
    'Betrug',
    'Fake',
    'gefälschte Mail',
    'Link',
    'Smishing',
    'Cybergrooming',
  ],
  core: 'Beim Phishing wird nicht die Technik gehackt, sondern der Mensch – mit Tricks, Zeitdruck und falschen Namen.',
  picture: 'link',
  short:
    '„Phishing“ klingt wie das englische Wort für Angeln. Und genau so funktioniert es.\n\nBetrüger:innen werfen einen Köder aus und hoffen, dass jemand anbeißt. Der Köder ist eine Nachricht. Sie sieht aus, als käme sie von deiner Schule, einem Spiel oder einem Paketdienst.\n\nDarin steht zum Beispiel: „Dein Konto wird gesperrt! Klick sofort hier.“ Der Link führt aber auf eine gefälschte Seite.\n\nWer dort sein Passwort eingibt, verrät es den Betrüger:innen. Dieses Austricksen von Menschen nennt man Social Engineering.\n\nTypische Warnzeichen sind Zeitdruck, Drohungen und tolle Geschenke. Auch Rechtschreibfehler oder eine seltsame Absenderadresse fallen oft auf. Im Zweifel gilt: nicht klicken, sondern nachfragen.',
  deep:
    'Social Engineering nutzt menschliche Gefühle: Angst („Dein Konto ist gesperrt“), Gier („Gratis-Spielgeld!“), Neugier, Hilfsbereitschaft oder Respekt vor Autoritäten („Hier ist die Schulleitung“). Es gibt viele Varianten:\n• Smishing: Phishing per SMS.\n• Quishing: ein gefälschter QR-Code, etwa auf einem Aufkleber.\n• Vishing: ein Anruf, bei dem sich jemand als Support oder Bank ausgibt.\n\nEine besonders gefährliche Form trifft Kinder und Jugendliche: Jemand baut im Netz langsam Vertrauen auf und will dann Geheimnisse, Fotos oder ein Treffen. Das nennt man Cybergrooming. Das Warnzeichen Nummer eins ist der Satz „Sag niemandem davon“. Mehr dazu steht im Artikel „Cybergrooming“.\n\nDie beste Abwehr ist ein zweiter, unabhängiger Weg: Du prüfst eine Nachricht nicht über den Link in der Nachricht, sondern rufst die Seite selbst auf oder fragst die angebliche Absender:in auf einem anderen Weg.\n\nAchte auf Doppelgänger-Adressen: In „paketdlenst.example“ steht ein l statt eines i, und auf den ersten Blick fällt das kaum auf. Auch der Text eines Links kann lügen. Wohin er wirklich führt, zeigt dir das Linkziel, wenn du die Maus darüber hältst, ohne zu klicken.',
  realLife: [
    'Klick nicht auf Links in überraschenden Nachrichten – öffne die Seite oder App lieber selbst.',
    'Gib Passwörter und Codes nie weiter, auch nicht an angebliche Mitarbeiter:innen oder Freund:innen.',
    'Will jemand, dass du etwas geheim hältst? Erzähl es sofort einer erwachsenen Person, der du vertraust.',
    HILFE_ZEILE,
  ],
  links: [
    {
      url: 'https://www.internet-abc.de/kinder/lexikon/p/phishing/',
      label: 'Phishing – einfach erklärt',
      source: 'Internet-ABC',
      audience: 'kinder',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://www.internet-abc.de/kinder/lexikon/c/cybergrooming/',
      label: 'Cybergrooming',
      source: 'Internet-ABC',
      audience: 'kinder',
      checkedAt: '2026-12-22',
    },
    {
      url: 'https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Cyber-Sicherheitslage/Methoden-der-Cyber-Kriminalitaet/Spam-Phishing-Co/Passwortdiebstahl-durch-Phishing/passwortdiebstahl-durch-phishing_node.html',
      label: 'Passwortdiebstahl durch Phishing',
      source: 'BSI',
      audience: 'jugendliche',
      checkedAt: '2026-12-13',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Social_Engineering_(Sicherheit)',
      label: 'Social Engineering (Sicherheit)',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  handbook: ['fake-kontakte'],
};
