# Proposal: Lexikon (Enzyklopädie)

## Why

Das Handbuch zeigt nur, was im Spiel schon freigeschaltet ist, und bleibt eng an den Missionen. Spieler:innen, Eltern und Lehrkräfte wünschen sich ein Nachschlagewerk, in dem man die Themen des Spiels (OSINT, Terminal, Betriebssystem, Netzwerk, Passwörter …) jederzeit und auch ohne Spielstand nachlesen kann – kindgerecht erklärt und mit Links zu seriösen Quellen, die zum Weiterlesen im echten Internet einladen (Wunsch und Leitplanken: `docs/ENTSCHEIDUNGEN.md`, „Nachtrag: Enzyklopädie“).

## What Changes

- Neues **Lexikon** mit zunächst 11 Artikeln zu den Themenblöcken aus `KONZEPT.md`: OSINT, Terminal/Kommandozeile, Betriebssystem, Dateien und Ordner, Prozesse, Netzwerk/Internet, IP-Adresse und DNS, Passwörter und Passphrasen, Verschlüsselung, Phishing und Social Engineering, Hacker:innen-Ethik und Recht.
- Jeder Artikel hat Kernsatz, Kurzerklärung, Vertiefung, „Im echten Leben“ und 2–4 geprüfte Links. Die Textmenge folgt dem Spielstil (user/admin/root) wie im Handbuch.
- Sichtbarer Name „Lexikon“ (Capability `encyclopedia`). Erreichbar **vom Startbildschirm ohne Spielstand** (auch für Lehrkräfte und Eltern) und **im Spiel als zweiter Reiter der Handbuch-App** – kein neues Desktop-Symbol.
- Gliederung nach Themenblöcken plus einfache Suche im Browser (Titel und Stichwörter), ohne Index-Bibliothek.
- **Externe Links** nur als vom Kind selbst angeklickte Navigation: Hinweisdialog „Du verlässt das Spiel“ bei jedem Link mit Anzeige der Zieladresse und Fokus auf „Abbrechen“, Öffnen im neuen Tab mit `rel="noopener noreferrer"`, nur `https` und nur Domains einer festen Liste. Keine eingebetteten Inhalte, keine Vorschaubilder, keine Favicons. Die CSP bleibt unverändert.
- Handbuch-Einträge bekommen einen Verweis „Mehr dazu im Lexikon“; Artikel verweisen nur auf bereits freigeschaltete Handbuch-Einträge und enthalten keine Missionslösungen.
- Artikelentwürfe liegen in diesem Change unter `inhalte/`, die geprüften Quellen mit Prüfdatum in `inhalte/QUELLEN.md`.

## Capabilities

### New Capabilities
- `encyclopedia`: jederzeit offenes Nachschlagewerk mit kindgerechten Artikeln, Gliederung, Suche, stilabhängiger Textmenge und sicher gekennzeichneten externen Links.

### Modified Capabilities
- `missions/prolog`: Requirement „Startbildschirm“ um den Knopf „Lexikon“ erweitert.
- `handbook`: Einträge verweisen auf passende Lexikon-Artikel, die Handbuch-App erhält einen Reiter zum Lexikon.

## Impact

- Inhalte: neuer Ordner `src/content/de/encyclopedia/` (ein Modul je Artikel, Index, Link-Whitelist, UI-Texte in `ui.ts`).
- Oberfläche: `src/ui/apps/Handbook.tsx` (Reiter), neue Komponenten `src/ui/encyclopedia/*`, `src/ui/StartScreen.tsx` (Knopf „Lexikon“), Stile in `styles.css`.
- Tests: Inhaltstests (Links, Whitelist, Spoiler, Textlängen, Doppelpunkt-Gendern), Komponenten- und Tastaturtests.
- Kein Einfluss auf Spielstand (`SAVE_VERSION` bleibt), Story, Engine oder CSP (`vite.config.ts` unverändert). Keine neue Abhängigkeit.
- Pflege: Links veralten; Prüfdatum je Link und eine Checkliste in `docs/` für die jährliche Prüfung.
