# whoami: Hacker

<p align="center"><img src="docs/design/logo/b-readme.svg" alt="Logo von whoami: Hacker" width="420"></p>

Ein Browser-Lernspiel für 10- bis 16-Jährige: Als neues Mitglied des White-Hat-Kollektivs **NEON** lernen Spieler:innen, wie Computer, Netze und Passwörter funktionieren – und wie man sich selbst schützt. Konzept: [KONZEPT.md](KONZEPT.md). Aktueller Umfang: der Prolog „Die Nachricht“ und die Missionen „Der Test“, „Unter der Oberfläche“, „Wege durchs Netz“, „Geheimbotschaften“, „Die Endlosschleife“, „Der Preis von gratis“, „Der Gruppenchat“, „Nur unter uns“ und „Der Cheat“. Wer lieber gleich loslegt, nimmt den Schnellstart „Hack in 60 Sekunden“, steigt direkt in Mission 9 ein oder baut in der Spielwerkstatt das kleine Spiel „Dachkatze“ um. Dazu kommen ein Lexikon mit Verweisen aus dem Spiel und drei Spielstile (`user`, `admin`, `root`). Die Anforderungen stehen unter `openspec/specs/`.

Das Spiel läuft komplett im Browser. Es gibt keinen Server, keine Telemetrie und keine externen Schriften oder CDNs. Der Spielstand liegt nur im `localStorage` und lässt sich als Code exportieren. Solange Mission 7 oder 8 läuft, liegt der laufende Stand nur im `sessionStorage` des Tabs.

## Befehle

Voraussetzung: Node.js 22.22 oder neuer, 24.15 oder neuer oder ab 26 (so verlangen es Vitest und jsdom, siehe `engines` in `package.json`).

```bash
npm install
```

```bash
npm run dev
```

Startet den Entwicklungsserver unter http://localhost:5173.

```bash
npm run build
```

Prüft die Typen (`tsc -b`) und baut die statische Seite nach `dist/`. Die Seite funktioniert aus jedem Unterordner (`base: './'`), etwa auf einem Schulserver.

```bash
npm run preview
```

Zeigt den fertigen Build lokal an.

```bash
npm test
```

Führt alle Tests einmal aus (Vitest mit jsdom). Mit `npm run test:watch` laufen sie bei jeder Änderung neu. Einen einzelnen Test startest du zum Beispiel so:

```bash
npx vitest run src/logic -t "Passwort"
```

## Aufbau

| Ordner | Inhalt |
|---|---|
| `src/engine` | Spielzustand (Reducer + Context), Story-Engine, Speichern und Export-Code |
| `src/logic` | Reine Rätsel-Logik ohne UI: Passwort-Bewertung, Hinweise, Terminal, Ratezeiten, Textauflösung |
| `src/content/de` | Alle Inhalte als Daten: Story-Beats, Texte je Spielstil, Hinweise, Handbuch, Mails, Pinnwand-Hinweise, Lexikon (`encyclopedia/`) |
| `src/ui` | React-Komponenten: Start, Smartphone, Desktop mit Fenstern, Apps, Overlays, Theme |
| `src/test` | Test-Setup und echte Spielzustände für Komponententests |
| `docs` | Arbeitsweise, Entscheidungen, Lexikon-Pflege, Playtest-Leitfaden und Review-Notizen (`docs/reviews/`) |
| `openspec` | Anforderungen, Design und Aufgaben (OpenSpec) |

Die Story ist eine Liste von **Beats** in `src/content/de/story/`. Jeder Beat wendet beim Betreten Effekte an (App freischalten, Nyx schreibt, Rätsel starten …). Er reagiert auf Ereignisse (`on`) und geht weiter, sobald alle Ereignisse in `until` eingetreten sind. Texte können je Spielstil (`user`, `admin`, `root`) unterschiedlich sein. Fehlt eine Fassung, gilt die admin-Fassung.

## Online spielen

Bei jedem Push auf `main` baut ein GitHub-Actions-Workflow (`.github/workflows/deploy.yml`) das Spiel, führt vorher alle Tests aus und veröffentlicht `dist/` auf GitHub Pages. Die Adresse steht nach dem ersten Lauf in den Repository-Einstellungen unter **Pages** (Quelle: „GitHub Actions“). Auch online verlässt kein Spielstand den Browser.

## Mitarbeit

Wie die Rollen (Orchestrator, Developer, Reviews) zusammenarbeiten, steht in [docs/ARBEITSWEISE.md](docs/ARBEITSWEISE.md).

## Lizenz

[MIT](LICENSE). Code und Spielinhalte dürfen frei genutzt, verändert und weitergegeben werden, solange der Lizenzhinweis erhalten bleibt.

Hinweis: Das GitHub-Symbol auf der Startseite stammt aus Primer Octicons (MIT-Lizenz, Copyright GitHub Inc.). Das Logo ist eine Marke von GitHub und nicht von der MIT-Lizenz dieses Projekts umfasst. Details in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
