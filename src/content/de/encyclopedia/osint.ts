import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „OSINT – Wissen aus offenen Quellen“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/osint.md). */
export const osint: EncyclopediaArticle = {
  id: 'osint',
  title: 'OSINT – Wissen aus offenen Quellen',
  block: 'gesellschaft',
  keywords: ['OSINT', 'Recherche', 'offene Quellen', 'Datenschutz', 'Spuren im Netz', 'Social Media'],
  core: 'Was öffentlich ist, kann jede:r lesen – und viele kleine Infos ergeben zusammen ein großes Bild.',
  picture: 'schnipsel',
  short:
    'OSINT ist eine Abkürzung aus dem Englischen. Sie steht für „Open Source Intelligence“. Gemeint ist: Man sammelt Wissen aus offenen Quellen.\n\nOffen heißt, dass jede:r diese Quellen lesen darf. Dazu gehören Webseiten, Zeitungen, Karten und öffentliche Profile.\n\nJournalist:innen nutzen OSINT, um Falschmeldungen aufzudecken. Sicherheitsforscher:innen prüfen damit, was eine Firma aus Versehen verrät.\n\nEine einzelne Info wirkt oft harmlos. Ein Vorname, ein Foto vom Schulweg, ein Post zum Geburtstag. Zusammen können sie aber verraten, wo jemand wohnt oder wie sein Passwort lauten könnte.\n\nDarum ist OSINT auch eine Warnung für uns alle. Überleg dir, was du öffentlich zeigst.',
  deep:
    'Bei OSINT geht es nicht um Einbrechen. Man nutzt nur, was ohnehin offen zugänglich ist. Wer dagegen eine Sperre überwindet, zum Beispiel mit einem erratenen Passwort in ein fremdes Konto geht, macht kein OSINT mehr. Das ist ohne Erlaubnis nach § 202a des Strafgesetzbuchs strafbar. Trotzdem gelten Regeln: Daten über echte Menschen zu sammeln und zu veröffentlichen, kann ihre Privatsphäre verletzen. Das Sammeln und Zusammenführen ganzer Profile über eine Person nennt man „Doxing“, wenn es veröffentlicht wird, um jemandem zu schaden. Das ist unfair und kann strafbar sein.\n\nSeriöse OSINT-Arbeit hat deshalb ein Ziel, das Menschen schützt: zum Beispiel ein gefälschtes Foto entlarven oder herausfinden, ob eine Nachricht wirklich von einer Behörde kommt. Fachleute prüfen jede Info an mehreren Quellen. Sie fragen: Wer hat das veröffentlicht? Wann? Passt das Wetter auf dem Foto zum angeblichen Datum?\n\nAuch Angreifer:innen nutzen OSINT. Sie suchen Namen von Haustieren, Lieblingsvereine oder Geburtstage, weil viele Menschen solche Dinge in Passwörtern oder Sicherheitsfragen verwenden. Wer weniger über sich preisgibt, macht es ihnen schwerer.',
  realLife: [
    'Stell deine Social-Media-Profile auf „privat“ und prüf, wer deine Beiträge sehen kann.',
    'Poste keine Fotos, auf denen deine Adresse, dein Schulname oder dein Schulweg zu erkennen ist.',
    'Nutze keine Infos aus deinen Profilen (Haustier, Lieblingsverein) in Passwörtern.',
    'Sammle nie Infos über andere Menschen, um sie bloßzustellen.',
  ],
  links: [
    {
      url: 'https://klexikon.zum.de/wiki/Datenschutz',
      label: 'Datenschutz',
      source: 'Klexikon',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://www.internet-abc.de/kinder/lexikon/d/datenschutz/',
      label: 'Datenschutz – einfach erklärt',
      source: 'Internet-ABC',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://www.klicksafe.de/privatsphaere-und-big-data',
      label: 'Datenschutz und Privatsphäre',
      source: 'klicksafe',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Open_Source_Intelligence',
      label: 'Open Source Intelligence',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  handbook: ['osint'],
};
