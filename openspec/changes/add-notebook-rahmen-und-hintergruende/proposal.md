# Proposal

## Why

Die Projektverantwortlichen wünschen sich zwei Dinge (`docs/ENTSCHEIDUNGEN.md`, „Nachtrag: Notebook-Rahmen und Hintergründe“). Im Prolog sieht man das Smartphone als ganzes Gerät. Beim Wechsel zum Laptop füllt der Desktop dagegen sofort die ganze Fläche, und der Gerätewechsel ist kaum zu erkennen. Außerdem soll man das Notebook mit eigenen Neon-Hintergründen gestalten können, einige davon animiert und auf die Maus reagierend.

## What Changes

- **Notebook-Rahmen:** Ab dem Wechsel zum Laptop steht der Desktop in einem Notebook-Rahmen (Display mit Rand, angedeutete Unterseite), passend zum Smartphone im Prolog. Beim ersten Wechsel blendet das Notebook ruhig ein; mit Effekte aus geschieht das ohne Bewegung. Der Rahmen ist in den Einstellungen abschaltbar, dann bleibt die heutige Vollfläche. Bei 1024 × 768 und der Schriftgröße „Sehr groß“ nimmt der Rahmen nur wenig Platz. Fenster, Symbolraster, Taskleiste, Tipps und Hilfe bleiben vollständig innerhalb des Displays bedienbar. Bei knappem Platz wird der Rahmen automatisch schmal.
- **Wählbare Hintergründe:** In den Einstellungen gibt es einen Abschnitt „Notebook“ mit Hintergründen im Neon-Design. Vorgesehen sind „Raster“ (heutiger Look, statisch), „Horizont“ (statisch), „Netz“ (Partikel-Netz, reagiert auf die Maus) und „Datenstrom“ (langsam ziehende Lichtlinien). Die Animationen sind eine eigene kleine Canvas-Umsetzung ohne Fremdbibliothek und ohne externe Ressourcen. Bei „Effekte aus“ oder `prefers-reduced-motion` sind sie statisch. Es gibt kein Flackern und kein Blitzen. Die Bildrate ist begrenzt, verborgene Tabs pausieren, und auf schwachen Rechnern greift eine automatische Sparstufe. Text bleibt auf jedem Hintergrund WCAG-AA-lesbar.
- **Speichern:** Rahmen und Hintergrund gehören zu den Einstellungen, werden im Spielstand und im Export-Code gespeichert und mit der jeweils nächsten Spielstand-Version migriert.

Nicht Teil dieses Changes: eigene Bilder oder Fotos als Hintergrund, Ton, ein in die Story eingebundenes Einstellungs-Programm auf dem Notebook, Änderungen am Smartphone-Rahmen.

## Capabilities

### New Capabilities
- `desktop-background`: wählbare statische und animierte Hintergründe des Notebook-Desktops, mit Regeln für Lesbarkeit, Fotosensibilität, Ressourcenverbrauch und Mausreaktion.

### Modified Capabilities
- `fake-desktop`: Der Desktop erscheint in einem abschaltbaren Notebook-Rahmen, und alle Bedienelemente bleiben darin vollständig nutzbar.
- `game-settings`: neuer Einstellungsabschnitt „Notebook“ mit Rahmen an/aus und Hintergrundwahl.
- `save-system`: Notebook-Einstellungen werden gespeichert, exportiert und beim Laden älterer Stände mit Standardwerten ergänzt.

## Abhängigkeiten und Wechselwirkungen

- **Spielstand-Versionen:** Heute v5 (O7/O8 gemergt), Mission 2 nimmt v6. Der Notebook-Spielstand kommt zuletzt und nimmt die **nächste freie Version beim Merge** (design.md D6).
- **Reihenfolge** (`docs/ENTSCHEIDUNGEN.md`): Lexikon, Hervorhebung/Ränge/Missionsauswahl, Notebook-Layout (Container-Einheiten) vor der UI von Mission 2, Mission 2, Notebook-Spielstand zuletzt.
- **`add-hervorhebung-raenge-missionsauswahl`** (selber Branch, wird vorher umgesetzt): Die Kontrastprüfung (design.md D4) nutzt dessen Farbe `--c-attn`. Hervorhebungsrahmen und Rangübersicht müssen auf jedem Hintergrund den Kontrast halten. Die Einstellungen im Setup-Bildschirm des Direkteinstiegs bleiben ohne Notebook-Abschnitt.
- **`add-mission-2-unter-der-oberflaeche`:** Die Systemanzeige und die Dateien-App liegen im Display. Sie werden mit dem Rahmen bei 1024 × 768 geprüft.

## Impact

- `src/engine`: `Settings` um `frame` und `background` erweitert, Standardwerte, Ladeprüfung, Migration auf die nächste Version.
- `src/logic`: reine, deterministische Partikel- und Linien-Simulation, Bildraten- und Sparstufen-Logik, Helligkeitsgrenzen je Hintergrund.
- `src/content/de`: Namen und Beschreibungen der Hintergründe, Texte des Einstellungsabschnitts.
- `src/ui`: Komponente für den Notebook-Rahmen, Canvas-Hintergrund mit Animationsschleife, Umstellung der Desktop-Maße von Viewport- auf Container-Einheiten, Einstellungsabschnitt, Kontrast-Tests.
- Keine neuen Abhängigkeiten. Die CSP bleibt unverändert (`script-src 'self'`, `img-src 'self'`, `worker-src 'none'`).
