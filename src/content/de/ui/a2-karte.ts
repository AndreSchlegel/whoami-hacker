/** Beschriftungen des Pakets Karte (Gremium 23.12.2026). */
export const A2_KARTE_UI = {
  // ── Streifen „Weg eines Namens“ über der Netzwerkkarte (Mission 3, ab dem DNS-Schritt) ──
  'namePath.title': 'Weg eines Namens',
  'namePath.name': 'Name',
  'namePath.book': 'Telefonbuch (DNS)',
  'namePath.number': 'Hausnummer (IP)',
  'namePath.site': 'Webseite',
  'namePath.unknown': '?',
  'namePath.book.open': 'noch nicht geprüft',
  'namePath.book.dead': 'keine Antwort',
  'namePath.book.ok': 'antwortet',
  'namePath.site.off': 'lädt nicht',
  'namePath.site.on': 'lädt',
  'namePath.direct': 'Mit der Hausnummer geht es direkt',
  // Ein Text je Zustand, gleich in Karte und Liste.
  'namePath.text.open': 'Zu jedem Namen gehört eine Hausnummer, die IP-Adresse. Ob das Telefonbuch (DNS) antwortet, ist noch nicht geprüft.',
  'namePath.text.dead': 'Das Telefonbuch (DNS) antwortet nicht. Darum fehlt die Hausnummer zum Namen. Die Leitung ist heil: Mit der Hausnummer geht es direkt.',
  'namePath.text.ok': 'Das Telefonbuch (DNS) findet zum Namen die Hausnummer. Die Webseite lädt wieder.',
  // ── Dateien ──
  'dateien.locked': 'gesperrt',
} as const satisfies Record<string, string>;
