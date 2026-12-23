import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Passwörter und Passphrasen“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/passwoerter.md). */
export const passwoerter: EncyclopediaArticle = {
  id: 'passwoerter',
  title: 'Passwörter und Passphrasen',
  block: 'krypto',
  keywords: [
    'Passwort',
    'Passphrase',
    'Passwort-Manager',
    'Zwei-Faktor',
    '2FA',
    'Konto',
    'sicher',
    'Brute Force',
  ],
  core: 'Lang und zufällig schlägt kurz und kompliziert – und jedes Konto bekommt sein eigenes Passwort.',
  picture: 'passphrase',
  short:
    'Ein Passwort schützt deine Konten. Nur wer es kennt, kommt hinein.\n\nSchwache Passwörter sind kurz oder leicht zu erraten. Dazu gehören 123456, dein Name oder der Name deines Haustiers. Angreifer:innen probieren genau solche Passwörter zuerst aus.\n\nOft lassen sie Computer Millionen Möglichkeiten testen. Jedes zusätzliche Zeichen macht das viel schwerer. Darum ist die Länge so wichtig.\n\nEine gute Idee ist eine Passphrase. Das sind vier oder mehr zufällige Wörter hintereinander, etwa „Wolke Gabel Tiger Pfanne“. So ein Satz ist lang, schwer zu erraten und trotzdem gut zu merken.\n\nWichtig: Nutze für jedes Konto ein anderes Passwort. Sonst sind gleich alle Konten offen, wenn eins verraten wird.',
  deep:
    'Seriöse Dienste speichern dein Passwort nicht im Klartext, sondern nur einen sogenannten Hash: eine Art Fingerabdruck, aus dem man das Passwort nicht einfach zurückrechnen kann. Wird ein Dienst trotzdem gehackt, versuchen Angreifer:innen, die Hashes durch massenhaftes Raten zu knacken („Brute Force“) oder mit Listen bekannter Passwörter („Wörterbuchangriff“). Das geht viel schneller als auf einer Login-Seite. Wie gut eine Passphrase dann schützt, hängt von ihrer Länge und vom Verfahren des Dienstes ab. Nimm für wichtige Konten sechs zufällige Wörter aus einer großen Liste.\n\nDie Wörter einer Passphrase müssen wirklich zufällig sein – ein bekanntes Zitat oder ein Liedtext ist schnell geraten. Man kann sie zum Beispiel mit Würfeln aus einer Wortliste auswählen.\n\nEin Passwort-Manager merkt sich viele starke Passwörter für dich, geschützt durch ein einziges Hauptpasswort. Noch sicherer wird ein Konto mit Zwei-Faktor-Authentisierung (2FA): Zusätzlich zum Passwort brauchst du etwas, das du besitzt, etwa einen Code aus einer App. Selbst ein gestohlenes Passwort reicht dann nicht.',
  realLife: [
    'Gib dein echtes Passwort nie in Spiele oder Webseiten ein, die angeblich prüfen, ob es sicher ist.',
    'Nutze für jedes Konto ein anderes Passwort und verrate es niemandem – auch nicht Freund:innen.',
    'Schalte, wo möglich, die Zwei-Faktor-Authentisierung ein; frag dafür eine erwachsene Person.',
    'Ein Passwort-Manager hilft beim Merken – such ihn gemeinsam mit deinen Eltern aus.',
  ],
  links: [
    {
      url: 'https://www.internet-abc.de/kinder/lexikon/p/passwort/',
      label: 'Passwort – einfach erklärt',
      source: 'Internet-ABC',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Accountschutz/Sichere-Passwoerter-erstellen/sichere-passwoerter-erstellen_node.html',
      label: 'Sichere Passwörter erstellen',
      source: 'BSI',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Passwort',
      label: 'Passwort',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  handbook: ['passwoerter'],
};
