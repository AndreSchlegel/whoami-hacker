import type { EncyclopediaArticle } from './types';

/** Lexikon-Artikel „Ports und Dienste“ (Mission 3, design.md D10). Spielunabhängig, ohne Anleitung zum Scannen. */
export const portsDienste: EncyclopediaArticle = {
  id: 'ports-dienste',
  title: 'Ports und Dienste',
  block: 'netz',
  keywords: ['Port', 'Dienst', 'Portscan', 'Telnet', 'SSH', 'Angriffsfläche', 'Firewall'],
  core: 'Ports sind nummerierte Türen eines Geräts, und hinter jeder offenen Tür wartet ein Dienst.',
  short:
    'Ein Gerät im Netz kann mehrere Dinge gleichzeitig anbieten. Ein Drucker nimmt Druckaufträge an und zeigt oft eine eigene Webseite. Jedes dieser Angebote heißt Dienst. Damit die Daten beim richtigen Dienst landen, hat jeder Dienst eine eigene Tür mit einer Nummer. Diese Türen heißen Ports. Webseiten benutzen zum Beispiel die Ports 80 und 443. Ein Port ist offen, wenn dahinter ein Dienst auf Anfragen wartet. Jede offene Tür ist aber auch eine mögliche Schwachstelle. Darum gilt eine einfache Regel: Türen, die niemand braucht, schließt man. Fachleute nennen alle offenen Türen zusammen die Angriffsfläche eines Geräts.',
  deep:
    'Manche Dienste stammen aus einer Zeit, in der Netze klein und vertraut waren. Telnet auf Port 23 ist so ein Beispiel: ein Fernzugang, der alles unverschlüsselt überträgt, auch Passwörter. Heute benutzt man dafür SSH auf Port 22, das alles verschlüsselt.\n\nViele smarte Geräte wie Kameras, Steckdosen oder Lautsprecher kommen mit offenen Türen und einem Werkspasswort aus der Anleitung. Wer sie einrichtet, sollte unnötige Dienste abschalten, das Passwort ändern und Updates einspielen. Eine Firewall kann zusätzlich Türen von außen verschließen.\n\nWelche Türen offen sind, findet ein Portscan heraus. Fremde Geräte zu scannen ist ohne Erlaubnis tabu und kann nach § 202c StGB strafbar sein, wenn man damit einen Einbruch vorbereitet. Fachleute scannen nur Geräte, für die sie einen Auftrag haben.',
  realLife: [
    'Ändere bei neuen Geräten zusammen mit einer erwachsenen Person das Werkspasswort.',
    'Installier keine Apps, die Netze oder Geräte scannen, und scanne nie fremde Geräte.',
    'Updates schließen oft Lücken in Diensten. Lass sie zu, wenn dein Gerät danach fragt.',
  ],
  links: [
    {
      url: 'https://de.wikipedia.org/wiki/Port_(Protokoll)',
      label: 'Port (Protokoll)',
      source: 'Wikipedia',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
    {
      url: 'https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Router-WLAN-VPN/router-wlan-vpn_node.html',
      label: 'Router, WLAN und VPN',
      source: 'BSI',
      audience: 'jugendliche',
      checkedAt: '2026-12-12',
    },
  ],
};
