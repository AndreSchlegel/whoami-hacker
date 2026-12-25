# whoami: Hacker – Konzept (Arbeitsstand)

> Titel: **whoami: Hacker** (angelehnt an den Terminal-Befehl `whoami`, der im Spiel vorkommt)
> Stand: 2026-12-12 – Ergebnis von zwei Interviews und dem Gamedesign-Review (`REVIEW-GAMEDESIGN.md`)

## Vision

Ein Browserspiel, in dem Kinder und Jugendliche (10–16) in die Rolle von White-Hat-Hacker:innen schlüpfen
und dabei Informatik lernen: Betriebssysteme, Netzwerke, Kryptografie, Programmieren – und die
gesellschaftlichen Seiten von Technik. Zielgruppe sind reine App-Nutzer:innen ohne Hintergrundwissen.
Der Hacker-Mythos ist der Motivationstreiber; schnelle Erfolgserlebnisse von Minute 1 an.

## Festgelegte Entscheidungen

| Thema | Entscheidung |
|---|---|
| Plattform | Browser, ohne Installation |
| Zielgerät | **Nur PC/Laptop/Chromebook mit Tastatur.** Tablets und Smartphones werden nicht unterstützt |
| Kontext | Selbstständig zu Hause spielbar, ohne Lehrkraft |
| Stufen | **Eine Hauptstory für alle.** Ein jederzeit umschaltbarer Spielstil **user / admin / root** regelt Textmenge, Hilfen und Erklärtiefe; zusätzlich optionale **root-Challenges** für Fortgeschrittene. Der Stil ist eine Vorliebe, keine Prüfung – wer „root“ wählt und hängt, kann wechseln |
| Interaktion | Simulierter Fake-Desktop (Mail, Chat, Dateien, Browser …); das Terminal wird schrittweise freigeschaltet und immer wichtiger |
| Struktur | **Prolog + in sich abgeschlossene Missionen** mit eigenem Fall und Rahmen. NEON und Nyx verbinden sie; ein durchgehender Gegenspieler ist nicht nötig |
| Einstiege | **Drei Türen in eine Geschichte:** Zocken (Schnellstart „Hack in 60 Sekunden“, dann Mission 9), Geschichte (Prolog), Basteln (Spielwerkstatt). Der gewählte Einstieg wird nicht gespeichert, und niemand wird in einen Typ einsortiert. Der Schnellstart hat keine Figuren, keinen Namen und keinen Spielstand. Vor Mission 9 stehen Fiktionshinweis, Kodex und die Regel zum Vertrauen; danach empfiehlt das Spiel den Prolog. Wer Mission 9 geschafft hat, nimmt Mappenblatt und Spielwerkstatt mit |
| Kollektiv | **NEON** – eine Gruppe junger White-Hat-Hacker:innen |
| Mentor:in | **Nyx**, selbst Jugendliche:r (im Spiel ohne Altersangabe, siehe `docs/ENTSCHEIDUNGEN.md` E8), geschlechtsneutral. Gleich zu Beginn sagt Nyx sinngemäß: „Trau Fremden im Netz nicht – auch mir nicht. Überprüf mich.“ Die erste Aufgabe ist, Nyx und NEON zu verifizieren. Damit wird das Grooming-Muster (anonyme Person lockt Kind in geheime Gruppe) nicht reproduziert, sondern zum Lerninhalt |
| Erlaubnis zum Hacken | **NEON hackt nur mit Erlaubnis** (Kodex-Grundsatz, Abgrenzung zu § 202a StGB). Mission 1 = Training an Nyx' eigenen Testsystemen. Später: Aufträge, Bug-Bounty-Programme. Ein Hinweis ist ein Anlass, nie eine Erlaubnis. Lücken werden verantwortungsvoll gemeldet (Responsible Disclosure) |
| Feedcorp | Fiktiver Tech-Konzern, **nur in den Missionen zu Social Media, Suchtspielen und Datensammelei**. Produkte: Social-Media-App **Swyp** (endloser Feed) und Spiel **Crystal Clash** (Kristalle als Ingame-Währung, Lootboxen) |
| Vermittlung | Nyx erklärt knapp im Chat; Details landen in einem freischaltbaren „Hacker-Handbuch“ |
| Ethik | Kodex von NEON (5 Punkte, Punkt 5: keine Geheimnisse vor den Menschen, die auf uns aufpassen) + Entscheidungen an Schlüsselstellen mit spürbaren Story-Folgen |
| Fiktion | Das Spiel sagt ausdrücklich, dass NEON und Nyx erfunden sind; fiktive Domain `neon-kollektiv.example` |
| Fortschritt | Ränge in NEON: **Signal → Spark → Glow → Flare → Neon** + Freischalten neuer Tools/Befehle im Fake-Desktop. Neon ist der letzte Rang; abgeschlossene Aufträge danach liegen in der **Auftragsmappe** |
| Erster Hack | Schwaches Passwort knacken – an einem Testkonto von Nyx (Hinweise aus Mails/Social Media sammeln) |
| Look | Neon-Cyberpunk, dunkel, aber freundlich und zugänglich |
| Speichern | Nur lokal im Browser, kein Account, keine Daten von Kindern auf Servern; Export-Code prominent anbieten (localStorage geht leicht verloren) |
| Messung | **Ausschließlich begleitete Playtests**, keinerlei Telemetrie |
| KI-Mission | **Simulierter Assistent** mit vorbereiteten Antworten/Regeln, kein echtes Sprachmodell |
| Verbreitung | Eltern, Schulen, Jugendarbeit/Vereine und Mundpropaganda → Info-Seite für Erwachsene früh mitdenken, Lernziel-Übersicht für Lehrkräfte später |
| Sprache | Deutsch, Texte ausgelagert (i18n-fähig) |
| Umfang | **MVP: Prolog + 3–4 Missionen**, die allein schon wertvoll sind; weitere Missionen modular ergänzbar |
| Erster Prototyp | Prolog + Mission 1 komplett spielbar (~20–30 Min.) |
| Tech-Stack | Vite + TypeScript + React, statisch gehostet, ohne externe Fonts/CDNs/Analytics |

## Themenblöcke

- Dateien & Betriebssystem (Ordner, Pfade, versteckte Dateien, Rechte, Prozesse, Terminal)
- Netzwerke & Internet (IP, Router, DNS, Ports, Weg einer Webseite)
- Passwörter & Kryptografie (Passwortstärke, Brute Force, Hashes, Verschlüsselung, Phishing/Social Engineering)
- Programmieren & Skripte (Variablen, Bedingungen, Schleifen, Automatisierung); Einstieg über das eigene kleine Spiel „Dachkatze“
- Online-Spiele (Server, Client, Lag, warum ein Server nachrechnet)
- Gesellschaft & Technik: Social-Media-Gefahren (süchtig machende Algorithmen, gefährliche Challenges),
  Suchtmechaniken in Spielen (Kaufanreize, Lootboxen, Dark Patterns), Datenschutz, KI & Prompt Injection

## Missionen (Grundgerüst; MVP-Auswahl noch offen)

| # | Mission | Rahmen / Erlaubnis | Informatik | Gesellschaft / Ethik |
|---|---|---|---|---|
| 0 | Prolog: Die Nachricht | – | Bedienung Fake-Desktop | Nyx überprüfen, Hackername, Kodex |
| 1 | Der Test | Nyx' Testsysteme | Passwortsicherheit, Infos sammeln (OSINT) | Eigene Passwörter |
| 2 | Unter der Oberfläche | Trainingsumgebung / Auftrag | Dateisystem, Terminal, versteckte Dateien, Prozesse | – |
| 3 | Wege durchs Netz | Auftrag | IP, Router, DNS, Ports, Netzwerk-Scan | Was verrät mein WLAN? |
| 4 | Geheimbotschaften | Auftrag | Caesar → moderne Verschlüsselung, Hashes | Phishing erkennen |
| 5 | Die Endlosschleife | Auftrag der Schülerzeitungs-AG | Wie ein Feed-Algorithmus funktioniert | Endlose Feeds, Apps, die das Aufhören schwer machen |
| 6 | Der Preis von gratis | Auftrag von Frau Demir (Test-Handy) | Datenabflüsse finden, Berechtigungen | Wie Gratis-Apps mit Daten Geld verdienen |
| 7 | Der Gruppenchat | Auftrag mit Vorwarnung (nachgestellte Gruppen) | Mustererkennung, sicherer Meldeweg | Mobbing in Gruppen, Hilfe holen |
| 8 | Nur unter uns | Auftrag mit Vorwarnung (Jugendtreff) | – | Cybergrooming, Warnzeichen, Hilfe holen |
| 9 | Der Cheat | Auftrag des Jugendtreffs (Raptors Kopie, Übungsserver) | Server und eigener Rechner, Variablen, Prüfen und Nachrechnen | Basteln oder Cheaten, faire Regeln, Fehlalarm gegen Ehrliche |
| 10 | Glitzerkristalle | Bug-Bounty von Feedcorp | Wahrscheinlichkeiten, Datenanalyse | Lootboxen, Dark Patterns |
| 11 | Automatisieren | Auftrag | Skripte, Schleifen | – |
| 12 | Die Assistenz | Auftrag | Wie Sprach-KIs funktionieren, Prompt Injection (simuliert) | KI-Verantwortung |
| 13 | Finale | offen | Alles zusammen | Entscheidung: verantwortungsvoll melden vs. Rache/Leak |

## Vor dem Prototyp noch zu klären (aus dem Review)

- **Core Loop und 5–7 Kernmechaniken**: Was tun Spieler:innen Minute für Minute? Welche Mechaniken kommen in Mission 1 vor?
- **Hilfe- und Feedbacksystem**: gestaffelte Hinweise, keine Sackgassen, freundlicher Umgang mit Fehleingaben
- **Lernziele und Transfer-Moment** für Prolog + Mission 1
- **Storyboard** der ersten 5 Minuten und von Mission 1 (Nachrichten, Hinweise, Passwort-Logik, Fehlwege)
- **Playtest-Plan**: mit wem (je 2–3 Kinder um 10 und um 15), was beobachten
- **MVP-Auswahl**: welche 3–4 Missionen
- Grundlagen Barrierefreiheit (Kontrast, Schriftgröße, abschaltbare Effekte) und Diversität der NEON-Figuren von Anfang an
