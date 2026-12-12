export interface HandbookEntry {
  id: string;
  title: string;
  /** Kernsatz. */
  core: string;
  /** Kurzerklärung, höchstens fünf Sätze. */
  short: string;
  /** Vertiefung (aufklappbar). */
  deep: string;
  /** Abschnitt „Im echten Leben“, falls die eigene Sicherheit betroffen ist. */
  realLife?: string[];
  /** Passender Lexikon-Artikel (ID aus `encyclopedia/`), zeigt „Mehr dazu im Lexikon“. */
  encyclopedia?: string;
}

export const HANDBOOK: HandbookEntry[] = [
  {
    id: 'kodex',
    encyclopedia: 'ethik-recht',
    title: 'Der NEON-Kodex',
    core: 'Wir hacken nur mit Erlaubnis.',
    short:
      'Hacken heißt, Technik so gut zu verstehen, dass man ihre Schwächen findet. White-Hat-Hacker:innen (die Guten mit Erlaubnis) tun das, um Menschen zu schützen. Sie arbeiten nur mit Erlaubnis und melden, was sie finden. Erlauben kann nur, wem das Konto oder System gehört – vorher, ausdrücklich und mit Grenzen. Ohne Erlaubnis in fremde Konten oder Systeme einzudringen, ist verboten.',
    deep:
      'Die fünf Regeln von NEON:\n1. Wir hacken nur mit Erlaubnis.\n2. Wir schützen die Daten anderer und schaden niemandem.\n3. Wir melden, was wir finden – an die, die es beheben können.\n4. Wir teilen Wissen, keine Beute.\n5. Wir haben keine Geheimnisse vor den Menschen, die auf uns aufpassen.\n\nIn Deutschland ist es nach § 202a des Strafgesetzbuchs strafbar, sich ohne Berechtigung Zugang zu geschützten Daten zu verschaffen. Viele Firmen laden Hacker:innen aber ausdrücklich ein, Lücken zu suchen – in sogenannten Bug-Bounty-Programmen. Wer dort eine Lücke meldet, bekommt oft sogar eine Belohnung.',
  },
  {
    id: 'fake-kontakte',
    encyclopedia: 'phishing-social-engineering',
    title: 'Fake-Kontakte erkennen',
    core: 'Prüf, wer dir schreibt – über einen zweiten, unabhängigen Weg.',
    short:
      'Im Netz kann sich jede:r als jemand anderes ausgeben. Typische Warnzeichen: Die Person fragt nach privaten Daten, macht Zeitdruck oder will, dass du etwas geheim hältst. Prüf Behauptungen an einer Quelle, die die Person nicht selbst kontrolliert. Aber auch Webseiten und Codes lassen sich fälschen: Bei Fremden aus dem Netz frag immer eine erwachsene Person.',
    deep:
      'Wenn jemand vorgibt, eine andere Person zu sein, nennt man das Social Engineering: Statt Technik wird der Mensch „gehackt“. Angreifer:innen nutzen Gefühle wie Angst („Du fliegst raus!“), Neugier oder Hilfsbereitschaft. Die beste Verteidigung: kurz innehalten, nachprüfen und im Zweifel nichts schicken.',
    realLife: [
      'Schick Unbekannten keine privaten Daten wie Adresse, Schule, Telefonnummer oder Fotos.',
      'Lass dich nicht unter Druck setzen – echte Freund:innen können warten.',
      'Wenn dir etwas komisch vorkommt: Sprich mit einer erwachsenen Person, der du vertraust.',
      'Will jemand, dass du etwas vor deinen Eltern geheim hältst? Das ist ein Warnzeichen – erzähl es einer erwachsenen Person.',
      'Blockieren und melden ist immer erlaubt.',
      'Hilfe gibt es kostenlos und anonym bei der Nummer gegen Kummer: 116 111.',
    ],
  },
  {
    id: 'passwoerter',
    encyclopedia: 'passwoerter',
    title: 'Passwörter',
    core: 'Lang und zufällig schlägt kurz und kompliziert.',
    short:
      'Passwörter aus persönlichen Dingen wie Haustiername oder Geburtsjahr lassen sich leicht erraten. Jedes zusätzliche Zeichen vervielfacht die Möglichkeiten, die Angreifer:innen durchprobieren müssen. Eine Passphrase aus vier zufälligen Wörtern ist lang, leicht zu merken und sehr schwer zu erraten.',
    deep:
      'Angreifer:innen probieren selten wahllos. Sie beginnen mit häufigen Passwörtern (123456, passwort) und mit Infos über die Person. Rechnung im Spiel: Bei 1.000 Versuchen pro Sekunde dauert eine 4-stellige PIN 10 Sekunden, „Name + Jahr“ etwa 17 Minuten, 4 zufällige Wörter aus einer Liste mit 2.000 Wörtern dagegen rund 500 Jahre. Wichtig: Die Wörter müssen wirklich zufällig sein, nicht ein bekannter Satz.',
    realLife: [
      'Gib dein echtes Passwort nie in Spiele oder Webseiten ein, die angeblich prüfen, ob es sicher ist.',
      'Nutze für jedes Konto ein anderes Passwort.',
      'Eine Passphrase aus vier zufälligen Wörtern ist stark und gut zu merken.',
      'Ein Passwort-Manager kann sich Passwörter für dich merken – frag deine Eltern oder eine andere erwachsene Person danach.',
    ],
  },
  {
    id: 'osint',
    encyclopedia: 'osint',
    title: 'OSINT – Infos aus offenen Quellen',
    core: 'Was öffentlich ist, kann jede:r lesen und kombinieren.',
    short:
      'OSINT steht für „Open Source Intelligence“: Informationen aus offenen Quellen wie Profilen, Posts oder Webseiten. Einzelne Infos wirken harmlos, zusammen verraten sie viel. Genau so hast du Mikas Passwort gefunden.',
    deep:
      'Journalist:innen und Sicherheitsforscher:innen nutzen OSINT, um Dinge aufzudecken. Angreifer:innen nutzen dieselben Methoden, um Passwörter zu erraten oder Menschen zu täuschen. Deshalb gilt: Je weniger Privates öffentlich ist, desto schwerer wird es für sie.',
    realLife: [
      'Schau dir deine eigenen Profile mal mit fremden Augen an: Was verraten sie?',
      'Stell Profile auf „privat“, wenn möglich.',
      'Benutze nichts, was in deinen Posts steht, als Passwort.',
    ],
  },
];
