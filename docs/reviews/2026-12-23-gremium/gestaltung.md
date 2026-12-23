# Gremium: Gestaltung

Grundlage: Code in `.claude/worktrees/ausbau-2` (Stand 959003a), gespielt bei 1280×800 mit den Ständen m2-bericht, m3-geraete und m4-neon. Vorschläge 1 bis 7 betreffen Grafik, Vorschlag 8 Grafik und Orientierung. Die Missionen 7 und 8 bleiben überall bildfrei.

**Kernbefund:** Es gibt schon drei gute Bausteine: den Symbolsatz (`icons.ts`), die Szenen der Erklärvideos (`explainer/`) und das Röhren-Logo. Sie stehen aber nur an ihrem Ursprungsort. Missionsauswahl, Abschluss, Handbuch, Lexikon, Mails und Webseiten sind reiner Text oder nutzen Emoji, die je Betriebssystem anders aussehen.

## 1. Abschluss als Bühne statt als Textliste

- **Problem:** Das Abschluss-Overlay ist der Höhepunkt jeder Mission, besteht aber aus Rangname, Text, Aufzählung und einem großen Kasten mit Export-Code. Der Code nimmt mehr Platz ein als der Rang; bei 1280×800 muss man scrollen (gesehen nach Mission 2 und 4). `src/ui/Overlays.tsx:120` (Rangname), `:125` („✦“-Liste), `:132` (Code). Die Titel tragen ein 🎉 (`ui/m1.ts`, `m2.ts`, `m3.ts`, `m4.ts`).
- **Lösung:**
  - Oben eine Bühne (320×120) mit Rangzeichen links und Missionssignet rechts. Neue Datei `src/ui/art/RankMark.tsx`. Die fünf Zeichen wachsen aus einer Form: Punkt, Funke, Schein, Flamme, Raute (Motive R0 bis R4).
  - „Neu für dich“ als Kacheln: App mit `AppIcon size="tile"` und Name, Befehle als `mono`-Chips. Dafür in `RANK_INFO` neben `unlocks` ein Feld `items: [{app}|{commands}]`. `unlocks` bleibt Quelle für Rangübersicht, Wortzählung und Screenreader.
  - Export-Code in `<details>` „Spielstand sichern“, zugeklappt. Der Satz „Dein Fortschritt ist in diesem Browser gespeichert“ bleibt sichtbar. Ist nichts gespeichert (`localStored` falsch), ist es aufgeklappt.
  - Dieselben Rangzeichen (32 px) in `RankOverview.tsx`. Künftige Ränge in `--c-line` als ruhige Linie, ohne Schloss.
  - Missionen 5 und 6: nur Signet, kein Rang. Missionen 7 und 8: unverändert.
- **Nutzen:** Kinder sehen auf einen Blick, was sie geschafft haben und welche App neu ist.
- **Aufwand:** M
- **Risiko:** `progression/spec.md:17` verlangt Rang, Neues, Export-Code und Pause in einem Overlay. Das bleibt erfüllt, die Spec sollte „zugeklappt“ aber nennen. Tests suchen Titel und Listentexte (`content.test.ts:140`, `mission2.ui.test.tsx:302`). Keine Konfetti, kein Zähler.

## 2. Ein Signet je Mission

- **Problem:** „Mission wählen“ zeigt gleich aussehende Textkästen untereinander; bei 1280×800 sind nur knapp sechs von neun sichtbar (`MissionSelect.tsx:30`). Auch die Aufgabenanzeige und die Auftragsmappe (`MissionFolder.tsx`) haben kein Bild. Nichts verbindet eine Mission über das Spiel hinweg.
- **Lösung:**
  - `src/ui/art/MissionMark.tsx` mit `Record<MissionId, …>`, damit eine neue Mission ohne Signet den Build bricht (wie bei `ICONS`). Raster 96×96, Motive S0 bis S8.
  - Missionsauswahl: Signet links (72 px), Titel und Satz rechts, ab 48 rem Breite zweispaltig. So passen alle neun auf eine Seite. DOM-Reihenfolge bleibt die Story-Reihenfolge.
  - Dasselbe Signet im aufgeklappten Aufgabenfeld (32 px), im Abschluss (Vorschlag 1) und auf dem Blatt der Auftragsmappe (48 px).
  - Missionen 7 und 8 teilen ein neutrales Signet: die vorhandene Tafel aus `ICONS.uebungsraum`.
- **Nutzen:** Kinder finden „ihre“ Mission wieder, auch wer langsam liest. Lehrkräfte können auf ein Bild verweisen.
- **Aufwand:** M
- **Risiko:** Spoiler. Die Motive zeigen nur, was Titel und Teaser schon sagen. Immer `aria-hidden`, der Titel steht daneben.

## 3. Erlaubnis als Karte mit zwei Seiten

- **Problem:** Die wichtigste Regel des Spiels steht als grüner Schreibmaschinenblock in der Mail: „Erlaubt“ und „Nicht erlaubt“ in derselben Farbe, ohne Trennung (`Mail.tsx:54`, `styles.css:299`). In Mission 2 sind das sieben Zeilen am Stück, der Knopf „Auftrag annehmen“ rutscht an die Kante.
- **Lösung:**
  - Komponente `PermissionCard` in `src/ui/`. Sie zerlegt den vorhandenen Text an „Nicht erlaubt:“ und an Zeilenumbrüchen. Kein Wort ändert sich, die Wortzählung und die Tests auf `split('Nicht erlaubt:')` bleiben gültig.
  - Kopf: Siegel-Symbol und erste Zeile, wenn sie mit „ERLAUBNIS“ beginnt (Mission 6 beginnt direkt mit „Erlaubt:“). Links Feld „Erlaubt“ mit Haken und lime Rand, rechts „Nicht erlaubt“ mit Stopp-Zeichen und `--c-warn`-Rand. Eine Schlusszeile („Die Freigabe endet …“) steht unter beiden Feldern. Unter 30 rem Containerbreite untereinander.
  - Sätze je Feld als Liste, normale Schrift statt Monospace.
  - `m7-anfrage` bleibt beim heutigen `<pre>`, ebenso jeder Text ohne „Nicht erlaubt:“.
- **Nutzen:** „Hacken nur mit Erlaubnis“ wird zum wiederkehrenden Bild. Die Grenze ist vor jedem Auftrag in Sekunden erfasst.
- **Aufwand:** S bis M
- **Risiko:** Trennen nach Sätzen ist bei Abkürzungen heikel. Ein Test sollte für jede Mail prüfen, dass der zusammengesetzte Kartentext dem Original entspricht. Farbe nie allein: Überschrift und Symbol stehen dabei.

## 4. Kopfbilder in Handbuch und Lexikon

- **Problem:** 19 von 25 Handbuch-Einträgen haben kein Bild. Die sechs mit Video zeigen es erst nach einem Klick (`Handbook.tsx:106`, `EntryVideo`). Das Lexikon ist ganz ohne Bild: Die Übersicht ist eine Liste aus 19 Textzeilen, „Ports und Dienste“ erklärt „nummerierte Türen“ nur in Worten (`ArticleView.tsx:71`), obwohl die Hausszene mit Türen fertig ist.
- **Lösung:**
  - `StillPicture` aus `explainer/lazy.tsx` unter dem Kernsatz zeigen (`max-width: 22rem`, vorhandene Klasse `.intro-picture`). Feld `picture?: ScenePicture` an `HandbookEntry` und Lexikon-Artikel.
  - Stufe 1, ohne neue Zeichnung: vorhandene Szenen für Terminal, Dateien, Internet, DNS, Ports und Geheimschrift in Handbuch und passenden Lexikon-Artikeln.
  - Stufe 2: neue Motive H1 bis H8 für bildlose Einträge.
  - Lexikon-Übersicht: vor jedem der fünf Blöcke ein Symbol (24 px) aus dem Symbolsatz.
  - Ohne Bild bleiben: `mobbing-gruppen`, `vertrauen`, `cybermobbing`, `cybergrooming` und `fake-kontakte` (enthält Schutztexte).
- **Nutzen:** Das Merkbild steht dort, wo Kinder nachschlagen, und ist dasselbe wie im Video.
- **Aufwand:** Stufe 1 S, Stufe 2 M
- **Risiko:** Motive müssen zu `metaphern.ts` passen (z. B. Router = Postamt, nie Tür). Bei Schrift „Sehr groß“ rutscht Text nach unten, deshalb Höhe auf 11 rem begrenzen. Bilder mit eigener Aussage brauchen `role="img"` und einen Satz.

## 5. Fotobox mit echten Bildern statt Emoji

- **Problem:** In Mission 1 sucht man Hinweise in einem Fotoprofil, aber die „Fotos“ sind Emoji: 🐕💤, 🐕🎉, 🍕, 🎂 und 🧑 als Profilbild (`pages.tsx:165`, `:181` bis `:211`). Sie sehen je System anders aus und passen nicht zum übrigen Stil. Das erste Rätsel des Spiels wirkt dadurch unfertig.
- **Lösung:**
  - Vier Szenen (320×160) als `src/ui/art/FotoboxArt.tsx`, Motive F1 bis F4, dazu ein Profilbild ohne Gesicht (F5). `.post-img` wird zur Fläche im Verhältnis 2:1.
  - Bildunterschriften und anklickbare Hinweise (`Clue`) bleiben unverändert.
  - Das 📷 im Logo durch ein Linien-Symbol ersetzen.
- **Nutzen:** OSINT („was verrät ein Foto?“) wird erlebbar, und der erste Auftrag sieht nach einer echten Welt aus.
- **Aufwand:** M
- **Risiko:** Bilder dürfen nichts verraten, was der Text nicht sagt: kein Name am Halsband, keine Jahreszahl, keine Zahl auf der Torte. `aria-hidden` bleibt, weil die Unterschrift alles nennt.

## 6. Netzwerkkarte und Dateien mit Gerätebildern

- **Problem:** Auf der Netzwerkkarte sind alle Geräte gleiche Textkästen (`Netzkarte.tsx:286`): Router, Drucker, Musikbox und Gast-Handy unterscheiden sich nur durch Name und Rand. In der Dateien-App stehen 📁, 📄 und 🔒 als Emoji (`Dateien.tsx:75`), im Fenster daneben Linien-Symbole.
- **Lösung:**
  - `DEVICE_ICONS` in `icons.ts` (24er-Raster): Router, Laptop, Drucker, Lautsprecher, Kamera, Beamer, Tablet, Festplatte, Steckdose, Handy, Konsole, Server. Feld `icon` an den Geräten in `kiste.ts`.
  - Im Knoten steht das Symbol (20 px) über dem Namen, in der Liste davor. Farbe `currentColor`, nie Warnfarbe.
  - `UI_ICONS` um `folder`, `file` und `lock` ergänzen und in Dateien, Netzwerkkarte, Browserzeile und Mail-Anhang einsetzen.
- **Nutzen:** Kinder erkennen „das ist der Drucker“ ohne Rätselraten über Gerätenamen und können sich auf die Ports konzentrieren.
- **Aufwand:** S bis M
- **Risiko:** Die gesuchte Kamera darf nicht hervorstechen, also gleiche Strichstärke und Farbe für alle. Knoten werden höher: `mapBand.ts` und `netzkarteBand.test.ts` prüfen, dazu Schrift „Sehr groß“.

## 7. Webseiten mit eigenem Gesicht: Die Kiste und NEON

- **Problem:** Die Webseite der Kiste ist die Belohnung für die Reparatur in Mission 3, sieht aber aus wie eine Notiz: „▣ Die Kiste“, eine Überschrift, vier Listenpunkte (`pages.tsx:30`). Die Teamseite ist eine Tabelle ohne die Figurenzeichen aus dem Chat (`pages.tsx:132`).
- **Lösung:**
  - Kiste: Kopfbild über die volle Breite (640×160, Motiv W1), Wochenplan als vier Kacheln mit Symbol. Die Texte kommen weiter aus `KISTE_PROGRAMM`.
  - Vor der Reparatur zeigt `page-unreachable` in `Browser.tsx` das Motiv W2: ein Telefonbuch mit leerer Zeile.
  - NEON-Startseite: Kopfbild W3. Es darf das versteckte Wort nicht zeigen oder überdecken.
  - Teamseite: `Avatar` in Figurenfarbe vor dem Namen, Tabelle und Prüfcodes bleiben.
- **Nutzen:** Man sieht den Erfolg der eigenen Arbeit, und die Orte der Geschichte werden unterscheidbar.
- **Aufwand:** M
- **Risiko:** `chat-presentation` verbietet, einen Avatar als Beweis für Echtheit darzustellen. Der Hinweistext auf der Teamseite steht deshalb weiter direkt über der Tabelle. Prüfcodes müssen im Prolog auch am Smartphone gut vergleichbar bleiben.

## 8. Startseite: ein Bild vom Spiel und wo man steht

- **Problem:** Unter den Knöpfen ist bei 1280×800 rund ein Drittel der Startseite leer, nichts zeigt, worum es geht (`StartScreen.tsx:103`). „Weiterspielen“ sagt nicht, wo man weitermacht (`:118`). An geteilten Schulrechnern ist das wichtig.
- **Lösung:**
  - Am unteren Rand eine ruhige Szene (1200×260, Motiv B1), `aria-hidden`, nur ab 40 rem Fensterhöhe, unter dem Menü und nie dahinter.
  - Unter „Weiterspielen“ eine Zeile mit kleinem Signet (24 px), Hackername und Missionstitel, z. B. „Nova-Fuchs · Mission 3: Wege durchs Netz“. Quelle: `state.name` und die Mission des aktuellen Beats.
  - In den Missionen 7 und 8 und an ihrem Tor steht dort nur „Nova-Fuchs“, ohne Titel und Signet.
- **Nutzen:** Neue Kinder verstehen das Spiel sofort, wiederkehrende erkennen ihren Spielstand.
- **Aufwand:** M
- **Risiko:** Der Hackername ist für andere am selben Gerät sichtbar. Er ist selbst gewählt und kein echter Name, trotzdem im Schutz-Review nennen.

---

# Bildsprache

**Leitsatz:** Jedes Bild ist aus Neonröhren gebogen: dieselbe Linie wie im Logo und in den App-Symbolen, auf dunkler Platte.

## Regeln

| Punkt | Festlegung |
|---|---|
| Linie | `stroke-linecap` und `stroke-linejoin` rund, keine Haarlinien. Angezeigte Stärke etwa 1,5 bis 2,5 px |
| Strich je Raster | Symbol 24×24: 2 · Signet und Rangzeichen 96×96: 4 · Szene 400×225 und 320×160: 2 (Nebenlinien 1,5) · Kopfbild 640×160 und 1200×260: 2 |
| Füllung | Flächen nur in `--c-panel` oder `--c-panel2`. Höchstens ein kleiner Akzent voll gefüllt (z. B. ein Fenster) |
| Farben | Nur Token. Je Bild höchstens drei: eine Hauptfarbe, eine Nebenfarbe, `--c-border` für Umgebung |
| Hauptfarbe | Nach Thema wie die App-Gruppen: `cyan` Kommunikation, `sky` Web, `magenta` Wissen und Rang, `lime` Werkzeuge, `violet` Sicherheit |
| Reserviert | `warn` für Hilfe und Grenze, `danger` für Fehler, `remote` nur für fremde Rechner, `attn`-Rahmen nur für Neues, `--c-p-*` nur für Figuren. Ausnahme: Die vorhandenen Videoszenen nutzen `warn` für Dach und Schublade und bleiben so |
| Schein | Nur an der Hauptfarbe, ruhig: `drop-shadow` 2 px bei 60 % wie `.app-icon`, bei Signets und Rangzeichen 3 px. Nie auf Flächen oder Nebenlinien |
| Tiefe | Flache Vorderansicht. Kein Verlauf, keine Perspektive, kein Schlagschatten |
| Raster | Koordinaten auf halbe Einheiten, Rand mindestens 8 % der Breite, ein Motiv je Bild |
| Schrift im Bild | Möglichst keine. Wenn nötig, kurze Fachbegriffe in `--mono`, angezeigt mindestens 12 px, und dieselbe Aussage steht im Text |
| Bewegung | Standard: keine. Erlaubt ist einmaliges Einblenden bis 0,6 s im Abschluss, nie bei `.no-effects` oder `prefers-reduced-motion` |
| Kontrastdesign | Bei `forced-colors` Linien `CanvasText`, Flächen `Canvas`, kein Schein |
| Textalternative | Steht die Aussage daneben: `aria-hidden="true"`, `focusable="false"`. Trägt das Bild eigene Aussage: `role="img"` mit einem kurzen `aria-label` aus `content/de/ui` |

**Größen:** 20/24 px (Zeile), 32/48 px (Liste), 72/96 px (Signet), 22 rem breit (Kopfbild im Eintrag), volle Breite bis 10 rem hoch (Webseite).

**Technik:** Eigene Inline-SVGs in `src/ui/art/`, Farben über Klassen (`.art-main`, `.art-second`, `.art-env`), keine Inline-Styles, keine IDs für Filter. Alles außer Signets und Rangzeichen wird nachgeladen wie `explainer/chunk.ts`. Ein Test prüft: keine `url(`, keine Hex-Farben, jede Mission hat ein Signet.

## Verboten

- Gesichter und erkennbare Personen. Figuren erscheinen nur als Zeichen (Raute, Zacken, Pixel, Schlüssel, Initiale).
- Kapuzen, Masken, Totenköpfe, Einbruchswerkzeug, Waffen, Fadenkreuze, „Matrix-Regen“, Flackern.
- Bilder zu den Missionen 7 und 8, zu Schutztexten und Hilfsangeboten.
- Echte Marken, Logos, App-Oberflächen oder Spielfiguren.
- Emoji als Bild oder Symbol in der Oberfläche. In Texten, die Figuren schreiben, bleiben sie erlaubt.
- Lockbilder: Truhen, Münzen, Konfetti, Schlösser vor künftigen Inhalten, Fortschrittsbalken.
- Bilder, die ein Rätsel verraten oder dem festen Vergleich in `metaphern.ts` widersprechen.

## Motive mit Einbauort

**Signets (96×96): Missionsauswahl, Aufgabenfeld, Abschluss, Auftragsmappe**

| Nr. | Mission | Bild |
|---|---|---|
| S0 | Prolog | Smartphone in Cyan, darüber eine Sprechblase mit der NEON-Raute. |
| S1 | 1 Der Test | Eingabefeld mit vier Punkten in Violett, davor eine Lupe in Cyan. |
| S2 | 2 Unter der Oberfläche | Aufgeklappter Laptop. Unter dem Bildschirmrand liegt eine zweite, gestrichelte Ebene mit einem Terminal-Winkel in Lime. |
| S3 | 3 Wege durchs Netz | Drei Geräte an einem Knoten, ein Weg leuchtet lime bis zum Bildrand. |
| S4 | 4 Geheimbotschaften | Postkarte mit Adresszeile und Zickzack-Zeichen statt Text, in der Ecke ein kleiner Schlüssel in Violett. |
| S5 | 5 Die Endlosschleife | Drei gestapelte Videokarten, ein Pfeil führt von der letzten zur ersten zurück. |
| S6 | 6 Der Preis von gratis | Preisschild mit einer Null, an der Schnur hängt ein kleiner Steckbrief ohne Gesicht. |
| S7, S8 | 7 und 8 | Dieselbe neutrale Tafel für beide (`ICONS.uebungsraum`), in `--c-border`, ohne Schein. |

**Rangzeichen (96×96): Abschluss, Rangübersicht**

| Nr. | Rang | Bild |
|---|---|---|
| R0 | Signal | Ein Punkt mit zwei Funkbögen. |
| R1 | Spark | Derselbe Punkt mit vier kurzen Strahlen. |
| R2 | Glow | Der Punkt in zwei ruhigen Ringen. |
| R3 | Flare | Eine Flamme aus einer einzigen Linie, der Punkt sitzt in ihrer Mitte. |
| R4 | Neon | Die NEON-Raute, innen der Punkt, außen eine zweite Kontur. |

**Fotobox (320×160): `pages.tsx`, `FotoboxProfile`**

| Nr. | Ort | Bild |
|---|---|---|
| F1 | Beitrag 1 | Hund liegt eingerollt im Körbchen, von hinten gesehen, darüber zwei kleine Schlafbögen. |
| F2 | Beitrag 2 | Hund sitzt vor einem offenen Umzugskarton, daran eine Schleife. |
| F3 | Beitrag 3 | Pizza von oben, ein Stück ist herausgezogen. |
| F4 | Beitrag 4 | Torte mit einer Kerze und einer Girlande, ohne Zahl. |
| F5 | Profilbild | Fußball im Kreis, passend zum Verein im Profil. |

**Handbuch und Lexikon (400×225): unter dem Kernsatz**

| Nr. | Eintrag | Bild |
|---|---|---|
| H1 | `kodex`, Lexikon `ethik-recht` | Tür mit Klingel und einer Karte mit Haken am Rahmen: erst fragen, dann eintreten. |
| H2 | `passwoerter` | Vier Wortkarten an einer Kette, daneben ein einzelnes kurzes Kärtchen. |
| H3 | `passwort-manager` | Tresor mit einem Fach, darin drei Schlüssel mit Punkten statt Passwörtern. |
| H4 | `osint` | Vier Schnipsel (Ball, Pfote, Schulhaus, Kalenderblatt), mit Linien zu einem Steckbrief ohne Gesicht verbunden. |
| H5 | `versteckte-dateien` | Schublade mit drei Mappen, die hinterste gestrichelt und mit einem Punkt vor dem Namen. |
| H6 | `prozesse` | Vier laufende Zahnräder in einer Reihe, eines deutlich größer, mit Lastbalken darunter. |
| H7 | `phishing` | Briefumschlag, die sichtbare Linkzeile und das echte Ziel gehen als zwei verschiedene Wege auseinander. |
| H8 | `pruefsummen` | Zwei gleiche Dokumente mit gleichem Fingerabdruck, ein drittes mit einem geänderten Strich und anderem Abdruck. |

**Webseiten und Startseite**

| Nr. | Ort | Bild |
|---|---|---|
| W1 | Kiste, Kopf (640×160) | Flaches Haus in Kistenform mit offener Tür und warmem Fenster, daneben Kickertisch und Notenlinie. |
| W2 | Browser, Name unbekannt (240×135) | Aufgeschlagenes Telefonbuch, die Zeile des gesuchten Namens ist leer (Bild für DNS aus `metaphern.ts`). |
| W3 | NEON-Startseite, Kopf (640×160) | Vier Figurenzeichen als Leuchtschilder an einer Leitung, in der Mitte die Raute. |
| B1 | Startseite, unten (1200×260) | Schreibtisch bei Nacht: Notebook mit Terminal-Zeichen, Smartphone, Tasse, dahinter Dächer mit wenigen hellen Fenstern und eine dünne Leitung von Haus zu Haus. |

**Leere Zustände (120×80, mit dem vorhandenen Satz darunter)**

| Nr. | Ort | Bild |
|---|---|---|
| L1 | Mail „Gesendet“ (`Mail.tsx:210`) | Leere Ablageschale mit einem Papierflieger. |
| L2 | Passwort-Manager (`PasswortManager.tsx:50`) | Offener, leerer Tresor. |
| L3 | Kryptolabor (`Kryptolabor.tsx:186`) | Buchstabenscheibe in `--c-border`, ohne Schein. |

## Reihenfolge

1. Vorschlag 4, Stufe 1, und Vorschlag 3: großer Gewinn ohne neue Zeichnungen.
2. Signets und Rangzeichen (Vorschläge 1 und 2). Sie legen die Bildsprache fest und werden vor allem anderen gegen die Regeln geprüft.
3. Fotobox und Gerätebilder (Vorschläge 5 und 6).
4. Webseiten, Startseite, übrige Handbuch-Motive und leere Zustände.

## Zum Fernwartungs-Fenster

Während dieser Prüfung entstand im Arbeitsbaum `src/ui/art/HostArt.tsx` (Zeitung für den ag-pc, Holzkiste für den kiste-pc, Handy mit Lupe). Das passt zur Bildsprache. Zwei Wünsche:

- Das Kopfbild der Kiste-Webseite (W1) und die Holzkiste aus `HostArt` sollten dasselbe Zeichen verwenden, damit der Ort wiedererkennbar ist.
- `--c-remote` nur am äußeren Rahmen des Fensters, nicht um jedes Werkzeug darin.
