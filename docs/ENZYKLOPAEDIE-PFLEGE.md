# Lexikon: Pflege der Artikel und Links

Das Lexikon (Code und Capability: `encyclopedia`) liegt in `src/content/de/encyclopedia/`: ein Modul je Artikel, `index.ts` (Liste, Themenblöcke, Suche), `links.ts` (Whitelist) und `spoilers.ts` (Lösungs-Token). Externe Seiten ändern sich. Deshalb werden alle Links **einmal im Jahr** und **vor jedem Release mit neuen Artikeln** von Hand geprüft. Die Tests laufen ohne Netz und prüfen nur Form und Whitelist, nicht die Erreichbarkeit.

Der Inhaltstest `encyclopedia.test.ts` schreibt eine Warnung (`console.warn`, kein Fehlschlag), sobald ein `checkedAt` älter als 12 Monate ist.

## Checkliste je Link

1. **Aufrufen:** Seite in einem normalen Browserfenster öffnen. Lädt sie ohne Fehler (kein 404, keine Weiterleitung auf eine Startseite)?
2. **Passung:** Erklärt die Seite noch das Thema des Artikels? Widerspricht sie dem Artikel nicht (z. B. „Hacker“ nur als Kriminelle)?
3. **Zielgruppe:** Stimmt die Angabe `audience` („für Kinder“, „für Jugendliche“, „für Erwachsene“) noch?
4. **Sauber:** Keine Werbung, kein Shop, keine Anleitung zum Eindringen in fremde Systeme, keine Anmeldung nötig.
5. **Adresse:** `https`, Host auf der Whitelist (`ALLOWED_HOSTS`), keine Query-Parameter und kein Abschnitts-Anker, wenn es sich vermeiden lässt.
6. **Datum:** `checkedAt` im Artikelmodul auf das Prüfdatum setzen (ISO, `JJJJ-MM-TT`).

Fällt ein Link durch: Ersatz aus `openspec/changes/add-enzyklopaedie/inhalte/QUELLEN.md` (Abschnitt „Reserve“) oder eine andere Seite einer Whitelist-Domain wählen. Jeder Artikel braucht 2–4 Links, Kinderquellen (Klexikon, Internet-ABC) zuerst.

## Neue Quelle oder neuer Artikel

- Neue Domains nur nach Review in `ALLOWED_HOSTS` aufnehmen. Die CSP in `vite.config.ts` bleibt unverändert: Links sind reine Navigation in einem neuen Tab.
- Neue Artikel: Kurzfassung 80–150 Wörter, Sätze höchstens 20 Wörter, Gendern mit Doppelpunkt, keine Figuren oder Missionen des Spiels, keine Lösungen. Hacking-Themen nennen „Erlaubnis“ und „§ 202a“.
- Neue Missionen tragen ihre Lösungs-Token (Passwörter, Codes, Pfade, Prozessnamen, PIDs, Befehlsfolgen) in `spoilers.ts` ein.

## Prüfprotokoll

| Datum | Umfang | Ergebnis |
|---|---|---|
| 2026-12-12 | alle 36 URLs der 11 Artikel (Abruf, HTTP-Status) | alle erreichbar (200); Inhalte und Zielgruppen siehe `QUELLEN.md` |
