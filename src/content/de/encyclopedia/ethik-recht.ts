import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Hacker:innen-Ethik und Recht“ (Entwurf: openspec/changes/add-enzyklopaedie/inhalte/ethik-recht.md). */
export const ethikRecht: EncyclopediaArticle = {
  id: 'ethik-recht',
  title: 'Hacker:innen-Ethik und Recht',
  block: 'gesellschaft',
  keywords: [
    'Hacker',
    'Hackerin',
    'Ethik',
    'White Hat',
    'Black Hat',
    'Gesetz',
    '§ 202a',
    'Strafgesetzbuch',
    'Responsible Disclosure',
    'Bug Bounty',
    'Erlaubnis',
  ],
  core: 'Gute Hacker:innen arbeiten nur mit Erlaubnis und melden Lücken an die, die sie beheben können.',
  picture: 'erlaubnis',
  short:
    'Das Wort „Hacker“ hat zwei Seiten. Ursprünglich meinte es Menschen, die Technik besonders gut verstehen und kreativ damit tüfteln. Heute denken viele bei dem Wort an Kriminelle.\n\nMan unterscheidet deshalb oft zwischen „White Hats“ und „Black Hats“. White-Hat-Hacker:innen suchen Sicherheitslücken, um Menschen zu schützen. Sie arbeiten nur mit Erlaubnis der Besitzer:innen.\n\nBlack Hats brechen ohne Erlaubnis ein, um zu schaden oder Geld zu erpressen.\n\nIn Deutschland ist das klar geregelt. Nach § 202a des Strafgesetzbuchs ist Folgendes strafbar: eine Zugangssicherung überwinden, um ohne Berechtigung an geschützte Daten zu kommen. Das gilt auch, wenn man „nur mal schauen“ wollte.\n\nNeugier ist gut. Aber fremde Konten und Systeme sind tabu, solange niemand ausdrücklich zustimmt.',
  deep:
    'Wer eine Lücke findet, sollte sie verantwortungsvoll melden. Das nennt man Responsible Disclosure: Man informiert zuerst die Betreiber:innen, gibt ihnen Zeit zum Reparieren und veröffentlicht erst danach – ohne Daten anderer Menschen zu verbreiten. Viele Firmen laden sogar ausdrücklich dazu ein. In Bug-Bounty-Programmen legen sie fest, was getestet werden darf, und zahlen Belohnungen für gemeldete Lücken. Mitmachen darf man dort meist erst ab 18 Jahren; Jüngere melden eine Lücke am besten über eine erwachsene Person.\n\nWichtig sind drei Fragen: Wem gehört das System? Hat diese Person vorher und ausdrücklich zugestimmt? Und was genau ist erlaubt (der „Scope“)? Nur wer alle drei sauber beantworten kann, hackt legal.\n\nNeben § 202a gibt es weitere Regeln, zum Beispiel § 202b (Abfangen von Daten) und § 202c StGB (Vorbereiten solcher Taten). Darunter fällt zum Beispiel, wer fremde Passwörter oder Einbruchsprogramme besorgt oder weitergibt, um einen Einbruch vorzubereiten. Auch fremde Netze scannt man nur mit Erlaubnis. Ob ein Scan allein schon strafbar ist, ist umstritten. Er kann aber Geräte stören und Ärger bringen. Auch „Zurückhacken“ ist verboten: Wer die Seite von Betrüger:innen lahmlegt, macht sich selbst strafbar (§ 303b StGB, Computersabotage). Ab 14 Jahren ist man in Deutschland strafmündig. Auch Schäden können teuer werden.\n\nDer Chaos Computer Club hat schon in den 1980er-Jahren eine Hackerethik formuliert. Darin stehen Gedanken wie „Öffentliche Daten nützen, private Daten schützen“. Daran knüpft auch der Kodex von NEON im Spiel an – NEON selbst ist aber erfunden.',
  realLife: [
    'Probier nie Passwörter oder Tricks an fremden Konten aus – auch nicht „aus Spaß“ bei Freund:innen.',
    'Üben ist erlaubt: an eigenen Geräten, in Lernspielen oder auf Übungsseiten, die das ausdrücklich erlauben.',
    'Hast du eine Lücke entdeckt, zum Beispiel in einer Schul-App? Erzähl es einer erwachsenen Person, die es den Verantwortlichen melden kann.',
  ],
  links: [
    {
      url: 'https://klexikon.zum.de/wiki/Hacker',
      label: 'Hacker',
      source: 'Klexikon',
      audience: 'kinder',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://www.gesetze-im-internet.de/stgb/__202a.html',
      label: '§ 202a StGB – Ausspähen von Daten',
      source: 'Gesetze im Internet',
      audience: 'erwachsene',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Responsible_Disclosure',
      label: 'Responsible Disclosure',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://de.wikipedia.org/wiki/Hackerethik',
      label: 'Hackerethik',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
  handbook: ['kodex'],
};
