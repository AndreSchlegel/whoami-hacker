# Design: Enzyklopädie

## Context

- Das Handbuch (`src/content/de/handbook.ts`, `src/ui/apps/Handbook.tsx`) zeigt freigeschaltete Einträge mit Kernsatz, Kurzfassung, aufklappbarer Vertiefung (im Stil root offen) und „Im echten Leben“. Dieses Muster übernimmt die Enzyklopädie.
- Der Startbildschirm (`src/ui/StartScreen.tsx`) hat bereits Panels (`code`, `adults`, `confirm`) als `Modal`; dort ist Platz für einen Knopf „Enzyklopädie“.
- Die In-Game-App „Browser“ (`src/ui/apps/Browser.tsx`) zeigt nur **simulierte** Seiten. Echte Links gibt es bisher nicht im Spiel.
- CSP (`vite.config.ts`): `default-src 'none'`, `connect-src 'none'`, `img-src 'self'`, `form-action 'none'`. Navigation über `<a>` wird von diesen Direktiven nicht erfasst; die CSP muss also für Links nicht geändert werden und bleibt unverändert.
- Der Desktop führt Apps schrittweise ein (`fake-desktop`: erster Desktop nur Mail und Handbuch).
- Motivation und Umfang: siehe proposal.md.

## Goals / Non-Goals

**Goals:**
- Kindgerechtes Nachschlagewerk, erreichbar mit und ohne Spielstand.
- Links ins echte Internet als bewusste, selbst ausgelöste Handlung mit Lerneffekt („Schau auf die Adresse“).
- Inhalte testbar: Länge, Links, Whitelist, Spoiler, Gendern.

**Non-Goals:**
- Keine Volltextsuche über alle Absätze, kein Such-Index, keine Fremdbibliothek.
- Keine Bilder, Videos oder eingebetteten Inhalte (auch keine eigenen Grafiken in dieser Ausbaustufe).
- Kein „gelesen“-Status, keine Punkte, kein Freischalten.
- Keine Druckansicht und keine Lernziel-Übersicht für Lehrkräfte (eigener späterer Change).
- Kein automatischer Link-Check im Build oder in Tests (Tests laufen ohne Netz).

## Decisions

### D1 Inhalte als TypeScript-Module, Markdown nur als Entwurf
Artikel liegen als `src/content/de/encyclopedia/<id>.ts` (Typ `EncyclopediaArticle`), gesammelt in `src/content/de/encyclopedia/index.ts`. Die Markdown-Dateien in `inhalte/` dieses Changes sind Autor:innen-Entwürfe und werden bei der Umsetzung übertragen.
*Alternative:* Markdown zur Laufzeit parsen – verworfen, braucht Parser (neue Abhängigkeit oder eigenes Risiko) und erschwert Typprüfung.

Schema:
```ts
interface EncyclopediaArticle {
  id: string;                 // kebab-case, z. B. 'passwoerter'
  title: string;
  block: 'system' | 'netz' | 'krypto' | 'gesellschaft';
  keywords: string[];         // für die Suche
  core: string;               // Kernsatz
  short: string;              // 80–150 Wörter, Stil user
  deep: string;               // Vertiefung (admin/root)
  realLife: string[];
  links: ExternalLink[];      // 2–4
  handbook?: string[];        // verwandte Handbuch-IDs, nur angezeigt wenn freigeschaltet
}
interface ExternalLink {
  url: string;                // https, Host auf Whitelist
  label: string;              // Linktext
  source: string;             // „Klexikon“, „Wikipedia“ …
  audience: 'kinder' | 'jugendliche' | 'erwachsene';
  checkedAt: string;          // ISO-Datum der letzten Prüfung
}
```

### D2 Zugang: Startbildschirm und Reiter im Handbuch
- Startbildschirm: Knopf „Enzyklopädie“ neben „Für Erwachsene“; öffnet eine Vollbild-Ansicht (kein Modal, weil Artikel lang sind) mit „Zurück zum Start“. Im Panel „Für Erwachsene“ ein Satz mit Verweis darauf.
- Im Spiel: Handbuch-App erhält zwei Reiter „Handbuch“ | „Enzyklopädie“ (ARIA-Tabs). So bleibt die schrittweise Einführung des Desktops unberührt, und das Kind findet beides an einem Ort.
*Alternative:* eigenes Desktop-Symbol – verworfen für jetzt (siehe Offene Frage F1), weil es die Spec `fake-desktop` („erster Desktop nur Mail und Handbuch“) berührt.

### D3 Gliederung und Suche
Übersicht nach vier Themenblöcken aus `KONZEPT.md` (Dateien & Betriebssystem, Netzwerke & Internet, Passwörter & Kryptografie, Gesellschaft & Ethik). Darüber ein Suchfeld, das `title` und `keywords` filtert: Kleinschreibung, `ä→ae`, `ö→oe`, `ü→ue`, `ß→ss` auf beiden Seiten. Mit 11 Artikeln reicht ein einfacher Filter; ein Index lohnt erst ab ca. 100 Artikeln.
*Alternative:* nur Gliederung ohne Suche – verworfen, weil Lehrkräfte gezielt suchen.

### D4 Stilabhängige Textmenge
Wie im Handbuch: Kernsatz + Kurzfassung immer, Vertiefung in `<details>` (root: offen). Ohne Spielstand gilt admin. „Im echten Leben“ und „Weiterlesen“ sind immer sichtbar, weil sie für alle wichtig sind. Kein eigener user-Kurztext nötig: Die Kurzfassung ist bereits für user geschrieben.

### D5 Externe Links
- Darstellung: Liste „Weiterlesen“ mit Linktext, Quelle, Zielgruppe („für Kinder“, „für Jugendliche“, „für Erwachsene“) und Symbol „↗ extern“ (Text, kein Icon-Font). Optisch anders als spielinterne Verweise (eigene Klasse, Unterstreichung + Symbol).
- Klick öffnet zuerst einen Dialog (`Modal`): „Du verlässt das Spiel“, Zieladresse als Domain in Monospace („www.internet-abc.de“), Satz „Dein Spielstand bleibt hier. Schau immer auf die Adresse, bevor du eine Seite öffnest.“ und zwei Elemente: „Seite öffnen“ (echtes `<a href target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">`) und „Abbrechen“. Nach dem Öffnen schließt der Dialog.
- Kein `window.open`, keine Navigation per JavaScript: Das Öffnen bleibt eine Handlung des Kindes auf einem echten Link.
- Keine Favicons, Vorschaubilder, `iframe`, `fetch` oder Prefetch (`<link rel=prefetch>`) – ein Test prüft das.
*Alternative:* nur Inline-Hinweis ohne Dialog – verworfen, siehe F2.

### D6 Whitelist
`src/content/de/encyclopedia/links.ts` exportiert `ALLOWED_HOSTS` (exakter Hostvergleich): `klexikon.zum.de`, `www.internet-abc.de`, `www.klicksafe.de`, `www.bsi.bund.de`, `www.planet-wissen.de`, `www.planet-schule.de`, `de.wikipedia.org`, `www.gesetze-im-internet.de`. Ein Inhaltstest parst jede URL mit `new URL()` und prüft `protocol === 'https:'`, Host in der Liste, kein Benutzer/Passwort in der URL, keine Query-Parameter, gültiges `checkedAt`.

### D7 Spoiler- und Sicherheitsprüfung
- `src/content/de/encyclopedia/spoilers.ts` sammelt Lösungs-Token: automatisch aus den Inhalten (Passwort-Antworten, Prüfcodes, Pfade und Prozessnamen der Missionen, sofern exportiert) plus eine handgepflegte Liste (z. B. `Kruemel2014`, `Krümel`, `skingen`, `.einstellungen`, `ls -a`, `kill`, PIDs). Der Test durchsucht alle Artikeltexte (normalisiert wie in D3).
- Angriffs-Wortliste als Warnsignal (z. B. „so knackst du“, „Schritt 1“, Tool-Namen für Angriffe); jede Fundstelle muss in einer Ausnahmeliste begründet sein.
- Artikel mit `block: 'gesellschaft'` oder Stichwort „Hacker“ müssen „Erlaubnis“ und „§ 202a“ enthalten.
- Missionen werden in Artikeln nicht namentlich erwähnt. Handbuch-Verweise erscheinen nur, wenn `state.handbook` die ID enthält; vom Startbildschirm aus nie.

### D8 Barrierefreiheit
`<main>`/`<nav>`-Landmarken in der Vollbild-Ansicht, `h2` Themenblock, `h3` Artikeltitel; Suchfeld mit sichtbarem Label; Trefferzahl als `aria-live="polite"`; externe Links mit `aria-describedby` auf einen versteckten Text „öffnet neuen Tab außerhalb des Spiels“; Dialog nutzt das vorhandene `Modal` (Fokusfalle, Escape, Fokus zurück). Schriftgröße über die vorhandenen CSS-Variablen. Kontrastpaare für die neue Link-Klasse in `theme.test.ts`.

### D9 Texte und Sprache
Alle UI-Texte in `src/content/de/ui.ts` (Schlüssel `enc.*`). Doppelpunkt-Gendern; ein Inhaltstest sucht typische Fehlformen (`*innen`, `_innen`, `Innen`, „Hacker“ ohne `:innen` außer in feststehenden Begriffen wie „Hackerethik“ und Linktiteln).

### D10 Pflege
Prüfdatum je Link. `docs/ENZYKLOPAEDIE-PFLEGE.md` beschreibt die jährliche manuelle Prüfung (aufrufen, Passung, Zielgruppe, Datum aktualisieren). Ein nicht kritischer Test gibt eine Warnung aus (kein Fehlschlag), wenn ein `checkedAt` älter als 12 Monate ist – so bleiben Tests zeitunabhängig grün.

## Risks / Trade-offs

- [Links veralten oder Inhalte der Zielseiten ändern sich] → Prüfdatum, Pflege-Checkliste, bevorzugt stabile Lexikon-Seiten; Wikipedia-Artikel statt Abschnitts-Anker.
- [Wikipedia ist für 10-Jährige oft zu schwer] → Kinderquellen (Klexikon, Internet-ABC) zuerst listen, Zielgruppe am Link anzeigen; Wikipedia als „für Jugendliche“ kennzeichnen.
- [Kind gerät von einer seriösen Seite aus weiter ins Netz] → Dialog mit Hinweis auf die Adresse; nur Seiten ohne Werbung/Shop; Hinweis in „Für Erwachsene“.
- [Klexikon definiert „Hacker“ anders als NEON, Internet-ABC sogar negativ] → Artikel greift die Begriffsvielfalt auf (White Hat/Black Hat); Internet-ABC „Hacker“ wird nicht verlinkt.
- [Dialog vor jedem Link nervt] → kurz, zwei Knöpfe, Fokus auf „Seite öffnen“; siehe F2.
- [Spoiler-Liste unvollständig] → automatische Token aus Inhalten + Review-Pflicht beim Hinzufügen neuer Missionen (Task in Mission-Changes).

## Migration Plan

Rein additiv, kein Spielstand-Feld, keine Migration. Rücknahme: Reiter und Startknopf entfernen, Ordner `encyclopedia/` löschen.

## Open Questions

- **F1 Eigenes Desktop-Symbol zusätzlich zum Reiter?** Empfehlung: Nein, vorerst nur Reiter im Handbuch und Startbildschirm. Ein eigenes Symbol kann später ab dem Rang Spark folgen, ohne Spec `encyclopedia` zu ändern.
- **F2 Hinweisdialog bei jedem Linkklick oder nur beim ersten pro Sitzung?** Empfehlung: bei jedem Klick – der Dialog zeigt jedes Mal die Zieladresse und übt damit „erst Adresse prüfen“; das passt zur Phishing-Didaktik.
- **F3 Anzeigename „Enzyklopädie“ oder „Lexikon“?** Empfehlung: „Lexikon“ als Reiter- und Knopftext (kürzer, Kindern vertraut durch Klexikon), „Enzyklopädie“ nur intern. Ändert nur UI-Texte in `ui.ts`; die Spec-Szenarien nennen den Arbeitstitel „Enzyklopädie“ und würden beim Archivieren angepasst.
- **F4 Klexikon richtet sich an 6–14-Jährige** – für 14–16-Jährige evtl. zu kindlich. Empfehlung: trotzdem verlinken, aber mit Zielgruppe „für Kinder“ beschriften und Wikipedia daneben anbieten.
