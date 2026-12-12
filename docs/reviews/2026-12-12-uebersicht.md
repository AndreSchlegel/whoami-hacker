# Erste Prüfrunde – Übersicht (2026-12-12)

Sieben lesende Rollen haben den Initialstand geprüft. Details in den Einzelberichten dieses Ordners.

| Rolle | Muss | Soll | Kann | Kurzurteil |
|---|---|---|---|---|
| QA (Task 12.1) | 1 | 6 | – | Alle drei Stile durchspielbar, keine Sackgassen, keine Konsolenfehler, nur eigene Requests. Tastatur-Lauf brauchte wegen Fokusproblemen Skripthilfe |
| UX & Barrierefreiheit | 4 | 9 | 7 | Text-Kontraste gut (≥ 6,3:1); Desktop-Icons, Modals, Überschriften, Terminal-Fokus mangelhaft |
| Code-Review | 1 | 6+ | – | Tests/Typen grün; Import aus Overlay-Beat bleibt hängen; keine Migration |
| Security & Datenschutz | 2 | 4 | – | Keine Datenabflüsse, `npm audit` sauber; Import-Validierung und Error Boundary fehlen |
| Didaktik & Jugendschutz | 5 | 3 | – | Starke Grundanlage; Verifikation, Geheimhaltung, Fiktionshinweis, Transfer nach dem Hack, Impressum |
| Game-Design | 2 | 3+ | – | Passwort-Feedback irreführend, ü-Sackgasse; Mission-2-Skizze liegt vor |
| Lektorat | 5 | 12 | 9 | Sprache sauber; Nyx einmal gegendert, „Angreifer“, Begriffsschwankungen |

Spieldauer (Schätzung QA für ein Kind): user 18–24 min, admin 25–32 min, root 30–40 min.

## Priorisierte Arbeitspakete

### Muss (vor dem ersten Kinder-Playtest)

| # | Paket | Quelle | Dateibereich |
|---|---|---|---|
| M1 | **Persistenz-Basis**: Import aus Overlay-Beat repariert, `migrate`/`normalize` mit voller Feldprüfung, Beat-ID statt Index, Längenlimit, relativer Leerlauf-Timer | Code M1/S1–S3, Security 1+7 | `src/engine` |
| M2 | **Error Boundary** mit „Zurück zum Start“ und „Spielstand löschen“ | Security 2 | `src/main.tsx`, neue UI-Komponente |
| M3 | **Desktop-Layout und Fokus**: Icon-Raster umbrechen/scrollen, Modal mit Fokusfalle/`inert`/Fokus-Rückgabe, Fokus in neue Fenster, Terminal-Fokusring, Fenstertitel als Überschriften, Escape im Hilfe-Panel | UX 1–4, QA | `src/ui` (Komponenten), `styles.css` |
| M4 | **Passwort-Feedback und ü-Weg**: Leerzeichen/Sonderzeichen korrekt rückmelden, Hinweis auf Baukasten-Karte | Game-Design | `src/logic/password.ts`, `src/content/de` |
| M5 | **Jugendschutz-Texte**: Verifikation relativieren („im echten Leben fälschbar, frag Erwachsene“), Geheimhaltung als Warnzeichen, Fiktionshinweis, Kasten „Im echten Leben“ nach dem Hack (§ 202a), Lektorats-Muss (Nyx neutral, Gendern, Prüfcode) | Didaktik 1–4, Lektorat | `src/content/de` |
| M6 | **Fiktive Domain** `neon-kollektiv.example` statt `.net` | Security 4, Didaktik 3 | `src/content/de` |
| M7 | **Seite „Für Erwachsene“** mit Elterntext; Impressum/Datenschutz vor Veröffentlichung | Didaktik 5 | `src/ui` StartScreen, `src/content/de` |

### Soll

- Export-Code komprimieren (`deflate-raw`, Format `2.…`, alte Codes lesbar) – nach M1.
- Terminal-Verlauf im Spielstand (nicht im Export) – nach M1.
- UI-Beschriftungen nach `src/content/de/ui.ts` auslagern; typgeprüfte Textschlüssel.
- CSP-Meta-Tag per Vite-Plugin nur im Build, `referrer`-Policy.
- Login-Versuche nicht im Klartext speichern.
- Ethik-Wahlen nicht als Fehlversuch zählen; Modal-Ketten am Ende straffen.
- Rahmenkontrast `--c-border` ≥ 3:1, Live-Regionen, `prefers-reduced-motion` im CSS, Fenstergrößen.
- Lektorat-Soll: Fachwörter im Stil user erklären, Mission-2-Ankündigung vereinheitlichen, „Spark“ statt „Funke“.
- M3-Ablauf: `nyx.pinnwand` passt nicht, wenn der erste Fund ein Ablenker ist.

### Kann

- Neon-Ideen (Rangabzeichen, Puls-Ring, lebendiger Hintergrund), Anglizismen, root-Challenge sichtbarer machen.

## Vorschlag Umsetzung (getrennte Dateibereiche)

1. **Developer A – Engine** (`src/engine`, `src/main.tsx`): M1 + M2, danach Export-Kompression und Terminal-Verlauf.
2. **Developer B – Inhalte** (`src/content/de`, `src/logic/password.ts`): M4, M5, M6, Lektorat-Soll; nach Entscheidung E1–E5.
3. **UX – UI** (`src/ui/**`, `styles.css`): M3, Kontrast, Live-Regionen; danach M7 und UI-Texte auslagern in Absprache mit B.

Task 12.1 bleibt offen, bis M3 gemergt ist und ein reiner Tastatur-Durchlauf ohne Skripthilfe gelingt.

## Entscheidungsfragen

- **E1** Darf das Spiel ausdrücklich sagen, dass NEON und Nyx erfunden sind?
- **E2** Kodex-Punkt „Keine Geheimnisse vor deinen Eltern“ aufnehmen?
- **E3** Laptop: Geschenk von Nyx oder „NEON schaltet deinen Desktop frei“? (Didaktik: Geschenk ist ein Grooming-Muster)
- **E4** Altersempfehlung: ab 10 mit begleitetem Einstieg oder ab 11/12 allein?
- **E5** Ethik-Wahlen mit kleinen bleibenden Folgen statt Zurücksetzen auf die „richtige“ Wahl?
- **E6** Mission 2: echte Schul-AG mit Malware-Thema oder wieder Nyx' Übungsserver? Aufforderung, den Task-Manager am echten Gerät anzusehen?
- **E7** Soll `Kruemel2014` als richtig zählen?
- **E8** Alter der Figuren anzeigen (Nyx 17, Kiwi 18)?
