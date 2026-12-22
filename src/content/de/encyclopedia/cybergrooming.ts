import type { EncyclopediaArticle } from './types';
import { BILDER_REGEL, HILFE_ZEILE } from '../schutz';

/** Lexikon-Artikel „Cybergrooming“. Wörtlich aus openspec/changes/add-mission-8-nur-unter-uns/fachstelle.md. */
export const cybergrooming: EncyclopediaArticle = {
  id: 'cybergrooming',
  title: 'Cybergrooming',
  // Neben „Phishing und Social Engineering“: Der Block „Gesellschaft & Ethik“ ist den Hacking-Themen mit § 202a vorbehalten.
  block: 'krypto',
  keywords: ['Grooming', 'Vertrauen', 'Geheimnis', 'Nur unter uns'],
  core:
    'Beim Cybergrooming nutzt jemand im Netz das Vertrauen eines Kindes aus.',
  short:
    'Im Netz kann man nette Leute kennenlernen, zum Beispiel beim Spielen. Manche sind aber nur nett, weil sie etwas wollen. Beim Cybergrooming baut jemand Vertrauen zu einem Kind auf, um es sexuell auszunutzen. Das geht oft langsam und freundlich. Deshalb merkt man es nicht sofort. Achte auf diese Zeichen: Geheimnisse, Druck, Geschenke, viel Lob oder ein anderer Kanal. Auch der Wunsch nach Bildern, Kamera oder einem Treffen gehört dazu. Es können Erwachsene sein, Jugendliche oder Menschen, die man kennt. Es kann alle Kinder treffen, Mädchen, Jungen und alle anderen. Schuld ist nie das Kind. Das gilt auch, wenn es geantwortet oder ein Bild von sich geschickt hat. Hol dir Hilfe, sobald sich etwas komisch anfühlt.',
  deep:
    'Eine Prüfung des Namens hilft hier wenig. Auch wer wirklich so heißt, kann schlechte Absichten haben. Wichtiger ist, was die Person will: Soll niemand davon erfahren? Fühlst du dich gedrängt?\n\nCybergrooming gegenüber Kindern unter 14 Jahren ist in Deutschland verboten und strafbar. Auch bei Älteren kann es verboten sein. Hilfe gibt es in jedem Alter. Die Verantwortung liegt nie bei den Kindern. Auch Apps und Spiele müssen besser schützen, zum Beispiel mit einfachen Meldeknöpfen.',
  realLife: [
    '1. Nicht mehr antworten. 2. Einer erwachsenen Person zeigen. 3. Zusammen Texte sichern, melden und blockieren. Blockieren ist nie falsch, wenn du es sofort brauchst.',
    BILDER_REGEL,
    'Droht jemand mit Bildern? Nicht zahlen, nichts mehr schicken, sofort Hilfe holen. Du bist nicht schuld.',
    `${HILFE_ZEILE} Bei Gefahr: 110.`,
  ],
  links: [
    { url: 'https://www.internet-abc.de/kinder/lexikon/c/cybergrooming/', label: 'Cybergrooming', source: 'Internet-ABC', audience: 'kinder', checkedAt: '2026-12-22' },
    { url: 'https://www.klicksafe.de/cybergrooming', label: 'Cybergrooming', source: 'klicksafe', audience: 'erwachsene', checkedAt: '2026-12-22' },
  ],
  handbook: ['vertrauen'],
};
