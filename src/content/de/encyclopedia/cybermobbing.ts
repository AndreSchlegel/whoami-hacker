import type { EncyclopediaArticle } from './types';
import { BILDER_REGEL, HILFE_ZEILE } from '../schutz';

/** Lexikon-Artikel „Cybermobbing“. Wörtlich aus openspec/changes/add-mission-7-gruppenchat/fachstelle.md. */
export const cybermobbing: EncyclopediaArticle = {
  id: 'cybermobbing',
  title: 'Cybermobbing',
  // Neben „Phishing und Social Engineering“: Der Block „Gesellschaft & Ethik“ ist den Hacking-Themen mit § 202a vorbehalten.
  block: 'krypto',
  keywords: ['Mobbing', 'Ausgrenzung', 'Gruppenchat', 'ausgeschlossen', 'gemein'],
  core:
    'Cybermobbing ist Mobbing mit Handy, Chat oder Spiel: immer wieder gegen dieselbe Person.',
  short:
    'Manchmal necken sich Freund:innen, und für alle ist das okay. Manchmal streiten sich zwei, die etwa gleich stark sind. Mobbing ist etwas anderes. Eine Person oder eine Gruppe ist immer wieder gemein zu jemandem. Sie lacht die Person aus, schließt sie aus oder verbreitet Gerüchte. Allein kommt man da schwer heraus, auch wenn man sich wehrt oder mitlacht. Passiert das im Netz, heißt es Cybermobbing. Dort hört es nach der Schule oft nicht auf, denn das Handy ist dabei. Viele lesen mit und finden es nicht gut. Die betroffene Person kann das aber nicht sehen. Schuld ist sie nie. Helfen kann fast jede:r: mit einer netten Nachricht und mit einer erwachsenen Person, die zuhört und handelt.',
  deep:
    'Programme können beim Suchen helfen, aber sie irren sich. Ein Filter für Schimpfwörter übersieht Ausgrenzung ohne Schimpfwort und meldet Witze unter Freund:innen. Besser sind Muster: Wer schreibt gegen wen, wie oft und in welche Richtung? Auch das reicht nicht, am Ende müssen Menschen hinschauen.\n\nIn Deutschland gibt es kein eigenes Gesetz mit dem Namen „Cybermobbing“. Einzelne Taten können aber strafbar sein, zum Beispiel Beleidigung, Bedrohung oder das Verbreiten peinlicher Bilder. Frag deshalb immer, bevor du ein Bild von anderen teilst.',
  realLife: [
    'Du bist betroffen: Du musst nicht antworten. Stummschalten und blockieren ist erlaubt. Bleib damit nicht allein und zeig es einer erwachsenen Person.',
    'Sichert zusammen gemeine Texte, mit Namen, Datum und Uhrzeit.',
    BILDER_REGEL,
    'Du hast mitgemacht: Das war nicht okay. Hör auf, entschuldige dich ohne Ausrede und lass dir dabei helfen.',
    `${HILFE_ZEILE} Bei Gefahr: 110.`,
  ],
  links: [
    { url: 'https://klexikon.zum.de/wiki/Mobbing', label: 'Mobbing', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-22' },
    { url: 'https://www.klicksafe.de/cybermobbing', label: 'Cybermobbing', source: 'klicksafe', audience: 'erwachsene', checkedAt: '2026-12-22' },
  ],
  handbook: ['mobbing-gruppen'],
};
