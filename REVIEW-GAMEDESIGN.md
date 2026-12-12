# Gamedesign-Review: whoami: Hacker

> Perspektive: Gamedesign für Serious Games / Lernspiele (10–16 Jahre)
> Grundlage: `KONZEPT.md`, Stand 2026-12-12 (Ergebnis des ersten Interviews)
> Datum: 2026-12-12

## Zusammenfassung

Vision, Setting und Themenauswahl sind stark und füllen eine echte Lücke zwischen „Sicherheitsaufklärung ohne Spielgefühl“ und „Terminal-Trainer mit hoher Hürde“. Das Konzept beschreibt aber bisher vor allem **Inhalte und Rahmen** (Was wird gelernt, wer sind die Figuren), nicht das **Spiel** (Was tut man Minute für Minute, wie scheitert man, wie hilft das Spiel). Dazu kommen zwei ethische Konstruktionsfehler, die sich durch das ganze Spiel ziehen würden: Ein anonymer Erwachsener rekrutiert Kinder per Chat in eine geheime Gruppe (klassisches Grooming-Muster), und „White Hat“-Hacker:innen dringen ohne Erlaubnis in Feedcorp-Systeme ein (das ist rechtlich und ethisch Grey Hat bzw. Selbstjustiz). **Urteil: noch nicht startklar für den Prototyp, aber nah dran.** Mit etwa ein bis zwei fokussierten Konzeptrunden zu Core Loop, Ethik-Rahmen, Zielgerät/Eingabe, Hilfesystem und den Lernzielen von Kapitel 1 kann der Prototyp „Intro + Kapitel 1“ sinnvoll starten – dann aber als Test genau dieser Annahmen mit echten Kindern.

---

## 1. Core Loop und Motivation

### Stärken
- **Hacker-Mythos als Treiber ist gut gewählt.** Er verwandelt „Ich lerne, was eine IP-Adresse ist“ in „Ich brauche die IP, um weiterzukommen“. Das ist intrinsisch motivierte Wissensanwendung statt Abfragen.
- **Erster Hack = Passwort erraten mit OSINT** ist ein hervorragender Einstieg: kein Vorwissen nötig, sofortiges Erfolgserlebnis, direkt übertragbar auf das eigene Leben.
- **Tools als Belohnung** (neue Befehle/Programme) ist die stärkste Fortschrittsmechanik im Konzept, weil Belohnung = neues Verb = neue Möglichkeiten. Das ist besser als Punkte oder Abzeichen.

### Schwächen / Risiken
- **Der Core Loop ist nicht definiert.** Es gibt keine Aussage dazu, was Spieler:innen in einer typischen Minute tun. Ohne das droht ein Textadventure: Chat lesen → Mail lesen → Antwort eintippen → Chat lesen. Für 10-Jährige ist das schnell ermüdend.
- **Fehlende „Rätselgrammatik“.** Welche wiederkehrenden Aufgabentypen gibt es (Hinweise kombinieren, Befehl finden, Daten filtern, Muster erkennen, Entscheidung treffen …)? Ohne festen Satz an Mechaniken wird jedes Kapitel ein Einzelstück, das ist teuer und für Spielende schwer erlernbar.
- **Der Mythos trägt nicht gleichmäßig.** Kapitel 1 (Passwort knacken) und 3 (Netzwerk-Scan) fühlen sich nach Hacken an. Kapitel 5 und 6 (Feed-Algorithmus, Lootboxen) drohen zu Analyse- bzw. Aufklärungseinheiten mit Hacker-Kostüm zu werden. Kapitel 2 (Dateisystem) ist inhaltlich nötig, aber ohne klare Mission „Ordner durchklicken“.
- **Überforderungspunkte:** Kapitel 3 (Netzwerke) ist das abstrakteste Thema und kommt früh. Kapitel 7 (Skripte) ist der größte Sprung im Schwierigkeitsgrad, weil Programmieren bis dahin nicht vorbereitet wurde.
- **Langeweile-Punkte:** Lange Mentor-Erklärungen vor Aktionen, Handbuch als Pflichtlektüre, Wiederholung derselben Rätselform.

### Verbesserungsvorschläge
1. **Core Loop explizit festlegen**, zum Beispiel:
   `Auftrag (Nyx/Ereignis) → Erkunden (Desktop/Terminal) → Hinweise sammeln & kombinieren → Hack/Aktion ausführen → sofortiges Feedback (sichtbare Wirkung) → kurze Einordnung (2–3 Sätze) → neues Tool/Handbuch-Eintrag`.
   Ziel: höchstens 60–90 Sekunden Lesen zwischen zwei eigenen Handlungen.
2. **5–7 Kernmechaniken definieren**, die über alle Kapitel wiederkehren und kombiniert werden, zum Beispiel: Hinweise sammeln (Notizbuch/Pinnwand), Befehl ausführen, Daten durchsuchen/filtern, Muster entschlüsseln, Systemdiagramm manipulieren (Netzwerk), Dialog-/Entscheidungswahl. Jedes Kapitel nutzt 2–3 davon und führt höchstens eine neue ein.
3. **Jedes Kapitel braucht einen „Hack-Moment“** mit spürbarer Wirkung in der Spielwelt. Beispiele: Kapitel 5 – den Feed-Algorithmus von Swyp im Simulator selbst „tunen“ und zusehen, wie eine Testperson hängen bleibt, dann umbauen. Kapitel 6 – Lootbox-Daten auslesen und die versteckte Drop-Rate entlarven. Kapitel 2 – eine versteckte Datei finden, die etwas in der Story kippt.
4. **Programmieren als roten Faden** statt als Block in Kapitel 7: ab Kapitel 2 kleine Befehlsketten, Wiederholungen, Pipes; Kapitel 7 ist dann nur die Formalisierung.
5. **Netzwerke visualisieren** (Karte mit Geräten/Paketen), nicht nur als Terminal-Output.

---

## 2. Didaktik

### Stärken
- **Konkrete, lebensnahe Anker** (Passwort, WLAN, Feed, Lootbox, KI-Assistenz) holen App-Nutzer:innen dort ab, wo sie sind.
- **Kombination Informatik + Gesellschaft** in jedem Kapitel ist didaktisch wertvoll und in bestehenden Angeboten selten.
- **Knapp im Chat, Details im Handbuch** ist das richtige Prinzip (Just-in-Time-Information statt Vorab-Vortrag).
- **Reihenfolge Passwort → Dateisystem → Netz** ist motivational sinnvoll: erst Erfolg, dann Grundlagen.

### Schwächen / Risiken
- **Lernziele sind Themen, keine Ziele.** „Passwortsicherheit“ sagt nicht, was ein Kind danach *kann* (z. B. „erklärt, warum ‚Bello2014‘ unsicher ist“, „bildet eine Passphrase“). Ohne operationalisierte Ziele lassen sich Rätsel nicht gezielt bauen und Lernerfolg nicht prüfen.
- **Transfer ins eigene Leben fehlt.** Kinder können im Spiel ein Passwort knacken, ohne dass sie danach ihr eigenes ändern. Es braucht pro Kapitel einen expliziten Transfer-Moment.
- **Das Handbuch wird nicht gelesen**, wenn es optional und textlastig ist. Das ist bei Lernspielen ein sehr häufiges Muster.
- **Stufenmodell user/admin/root ist problematisch:**
  - *Prestige-Falle:* Die Namen sind eine Hierarchie. Viele 10-Jährige wählen „root“, weil es am coolsten klingt, und scheitern. 15-Jährige empfinden „user“ als Kinderstufe, auch wenn sie es inhaltlich bräuchten.
  - *Selbsteinschätzung:* Kinder ohne Vorwissen können nicht beurteilen, wie schwer „mittel“ ist.
  - *Aufwand:* Drei Textfassungen plus Zusatzinhalte bedeuten nahezu dreifachen Content-Aufwand und dreifachen Testaufwand.
  - *Allein zu Hause:* Ohne Lehrkraft korrigiert niemand eine falsche Wahl. Das Kind bricht ab statt umzustellen.
- **Lesekompetenz streut stark.** Zwischen 10 und 16 liegt nicht nur Alter, sondern auch Lesefähigkeit, Deutsch als Zweitsprache, LRS. Ein chatgetriebenes Spiel ist primär ein Lesespiel.

### Verbesserungsvorschläge
1. **Pro Kapitel 2–4 operationalisierte Lernziele** im Format „Nach dem Kapitel kann ich …“ formulieren, plus ein Transfer-Ziel („… und habe für mich selbst …“). Für Kapitel 1 *vor* dem Prototyp.
2. **Stufen entkoppeln in zwei Achsen:**
   - *Textmenge/Sprache* (kurz & einfach ↔ ausführlich) – jederzeit umschaltbar, neutral benannt.
   - *Herausforderung* über **optionale Bonus-Aufträge** („Deep Dive“, „Root-Challenge“) statt getrennter Hauptpfade. Die Hauptstory ist für alle gleich lösbar; root-Inhalte sind freiwillige Zusätze.
   - Wenn die Namen user/admin/root bleiben sollen: jederzeit wechselbar, Wechsel ohne Fortschrittsverlust, und das Spiel schlägt nach wiederholten Fehlversuchen von sich aus einen Wechsel vor.
3. **Adaptive Hilfe statt fester Stufen** als Hauptmechanismus: das Spiel beobachtet Fehlversuche und Zeit und bietet gestaffelte Hinweise an (siehe Abschnitt 5).
4. **Handbuch als Werkzeug, nicht als Lektüre:** Einträge werden durch Spielen freigeschaltet (Sammelreiz), und manche Rätsel erfordern Nachschlagen (z. B. „welcher Port gehört zu welchem Dienst?“). Jeder Eintrag hat eine Ein-Satz-Version und ein „Mehr“.
5. **Transfer-Moment pro Kapitel**, freiwillig, aber belohnt: „Prüf dein eigenes Passwort gegen die Regeln, die du gelernt hast – du musst es uns nicht zeigen.“ Wichtig: nie echte Passwörter oder Daten eingeben lassen.
6. **Vorlesefunktion** (Browser-TTS) und einfache Sprache als Grundprinzip für alle Texte, nicht als Sonderstufe.

---

## 3. Narrativ und Ethik

### Stärken
- **Feedcorp als Gegner** ist klug: Der Feind ist nicht „der böse Hacker“, sondern Mechanismen, die die Zielgruppe selbst täglich erlebt. Das schafft Relevanz.
- **Swyp und Crystal Clash** sind gut erkennbare, aber fiktive Stellvertreter. Das vermeidet rechtliche Probleme und Werbung für echte Produkte.
- **Kodex + Entscheidungen mit Folgen** ist der richtige Ansatz, um Ethik erlebbar statt belehrend zu machen.
- **Geschlechtsneutraler Mentor** senkt das „Hacker = Typ im Hoodie“-Klischee.

### Schwächen / Risiken
- **Kritisch: Nyx folgt dem Grooming-Muster.** Eine unbekannte, anonyme Person schreibt ein Kind per Chat an, schmeichelt ihm („Du hast Talent“), rekrutiert es in eine geheime Gruppe und gibt Aufträge. Genau davor warnen Eltern, Schulen und Medienpädagogik. Unreflektiert trainiert das Spiel das Gegenteil dessen, was es beim Thema Social Engineering lehren will. Eltern und Lehrkräfte werden das bemerken.
- **Kritisch: „White Hat“ ohne Erlaubnis ist kein White Hat.** White-Hat-Hacking bedeutet *autorisiertes* Testen (Pentest, Bug-Bounty, Responsible Disclosure). Wenn NEON in Feedcorp-Systeme eindringt, weil Feedcorp „böse“ ist, ist das Selbstjustiz und in Deutschland strafbar (§ 202a ff. StGB). Das Spiel würde so vermitteln: „Hacken ist okay, wenn man die Guten sind.“ Das ist genau die Verharmlosung, die das Spiel vermeiden will.
- **Kapitel 1: Wessen Passwort?** Wenn das Kind per OSINT das Passwort einer (fiktiven) Person knackt, übt es Doxxing und Account-Übernahme. Das ist übertragbar auf Mitschüler:innen. Ohne klaren Erlaubnisrahmen ist das der heikelste Moment des ganzen Spiels.
- **Moralisierungsrisiko bei Feedcorp.** Viele Kinder lieben genau solche Apps und Spiele. Wenn Swyp-Nutzer:innen im Spiel als naive Opfer dargestellt werden, fühlt sich die Zielgruppe selbst angegriffen und schaltet ab. Ein komplett böser Konzern ist außerdem weniger glaubwürdig als ein ambivalenter.
- **Finale-Entscheidung zu offensichtlich.** „Verantwortungsvoll veröffentlichen vs. Rache/Leak“ hat eine klar sozial erwünschte Antwort. Kinder klicken die „richtige“ Option, ohne nachzudenken. Echte Ethik entsteht bei Dilemmata mit Kosten auf beiden Seiten.
- **Entscheidungen mit „spürbaren Story-Folgen“** sind teuer (Verzweigungen multiplizieren Inhalte), und das Konzept sagt nicht, wie weit sie reichen.
- **Ironie-Falle:** Das Spiel kritisiert Belohnungssysteme und nutzt selbst Ränge, Freischaltungen und Sammelreize. Wer das nicht anspricht, wird von aufmerksamen Jugendlichen oder Eltern darauf hingewiesen.

### Verbesserungsvorschläge
1. **Erlaubnisrahmen in die Story bauen.** Mögliche Varianten (kombinierbar):
   - Feedcorp hat ein **Bug-Bounty-Programm** oder eine Whistleblowerin bei Feedcorp beauftragt NEON / gibt Zugang.
   - NEON **übt an eigenen Testsystemen** (Kapitel 1–3 als „Aufnahmeprüfung“ an Nyx' Übungsservern, ausdrücklich so benannt).
   - Später: NEON arbeitet für eine **Verbraucherschutz-/Datenschutzbehörde oder eine Redaktion**, die Belege braucht. Funde werden über Responsible Disclosure gemeldet.
   - Der erste Kodex-Satz lautet sinngemäß: **„Wir hacken nur mit Erlaubnis.“** Und das Spiel hält sich selbst daran.
2. **Nyx-Problem zum Lerninhalt machen statt verstecken.** Vorschlag: In Kapitel 1 (Kodex, OSINT, Social Engineering) fordert Nyx die Spieler:in auf, *Nyx selbst zu überprüfen*: „Woher weißt du, dass ich echt bin? Fremden im Netz solltest du nicht trauen – auch mir nicht.“ Die Spieler:in findet Belege (öffentliche NEON-Seite, Verifikation über einen bekannten Kanal). Dazu ein klarer Rahmen außerhalb der Fiktion (z. B. ein kurzer Hinweis „Im echten Leben: Wenn dich Unbekannte anschreiben …“). Alternative: Nyx ist kein Erwachsener, sondern eine ältere Jugendliche bzw. ein älterer Jugendlicher oder eine KI – Letzteres zahlt auf Kapitel 8 ein.
3. **Kapitel-1-Ziel klar fiktiv und erlaubt:** Das Ziel ist ein von Nyx angelegter Test-Account („Fake-Person für die Aufnahmeprüfung“), und als Spiegel sieht die Spieler:in danach, was ihr *eigenes* Spielprofil verraten würde.
4. **Feedcorp ambivalent machen:** Mitarbeiter:innen mit nachvollziehbaren Motiven (Wachstumsdruck, gute Absichten, die kippen), eine Figur, die selbst gern Swyp nutzt. Botschaft: „Du bist nicht dumm, weil du das nutzt. Diese Apps sind von Profis so gebaut, dass sie dich festhalten. Jetzt siehst du, wie.“
5. **Echte Dilemmata statt Gut/Böse-Knopf**, z. B.: Ein Leak würde schneller helfen, aber Daten unbeteiligter Kinder öffentlich machen. Eine Meldung an die Behörde ist sauber, dauert aber, und in der Zwischenzeit läuft die Challenge weiter. Keine Option ist „Game Over“.
6. **Folgen günstig umsetzen:** Entscheidungen verändern Reaktionen, Nachrichten, Ruf im Kollektiv und den Epilog, aber nicht ganze Kapitel. Das hält den Aufwand linear.
7. **Meta-Moment in Kapitel 6:** „Ist dir aufgefallen, dass auch dieses Spiel dich mit Rängen belohnt? Hier ist der Unterschied …“ und dann wirklich keine Dark Patterns verwenden (keine Streaks, kein Zeitdruck, keine künstliche Verknappung, keine Erinnerungs-Pushs).

---

## 4. Bedienung und Progression

### Stärken
- **Fake-Desktop als Spielwelt** ist immersiv und macht abstrakte Dinge (Dateien, Prozesse, Browser) anfassbar.
- **Terminal schrittweise freischalten** ist genau richtig: erst klicken, dann tippen; das Terminal wird zur Belohnung statt zur Hürde.
- **Rangnamen Signal → Spark → Glow → Flare → Neon** passen zum Look und sind verständlich steigernd.

### Schwächen / Risiken
- **App-Nutzer:innen kennen keinen Desktop.** Fenster, Doppelklick, Ordnerbäume, Rechtsklick sind für viele 10-Jährige Fremdsprache. Der Fake-Desktop ist selbst schon eine Lernhürde, das Konzept behandelt ihn aber als vertrauten Einstieg.
- **Zielgerät ist nicht festgelegt.** Viele Kinder haben zu Hause nur Smartphone oder Tablet, in Schulen sind iPads verbreitet. Ein Terminal mit Tippen auf Touch-Bildschirmen ist mühsam; ein Desktop-Fenstersystem auf 6 Zoll unbedienbar. Diese Entscheidung beeinflusst die gesamte UI-Architektur und muss **vor** dem Prototyp fallen.
- **Tippen von Befehlen:** Rechtschreibung, Groß-/Kleinschreibung, Leerzeichen, deutsche Tastatur (Pipe, Tilde, Slash). Ein vertippter Befehl führt zu einer kryptischen Fehlermeldung – Frustration.
- **Ränge ohne Funktion:** Wenn Ränge 1:1 an Kapitel gekoppelt sind, sind sie nur ein Fortschrittsbalken mit Namen. Das ist okay, sollte aber bewusst so entschieden sein.

### Verbesserungsvorschläge
1. **Prolog auf einem Fake-Smartphone beginnen** (vertraute Oberfläche: Nachrichten, Social Media), dann übergibt Nyx einen „Hacker-Laptop“ – der Wechsel zum Desktop ist Teil der Story und wird Schritt für Schritt eingeführt (erst ein Fenster, dann mehrere).
2. **Zielgerät entscheiden.** Empfehlung: Desktop/Laptop/Chromebook mit Tastatur als primäres Ziel, Tablet mit Bildschirmtastatur als „muss funktionieren“, Smartphone ausdrücklich nicht unterstützt (mit freundlichem Hinweis). Das klar kommunizieren.
3. **Terminal kinderfreundlich machen:** Autovervollständigung (Tab), Befehlsvorschläge als antippbare Chips, Befehlshistorie (Pfeil hoch), tolerante Fehlermeldungen („Meintest du `ls`?“), Nyx kommentiert typische Fehler. In der leichten Einstellung kann man Befehle aus einer Liste wählen statt zu tippen; in der schweren muss getippt werden.
4. **Ränge mit Bedeutung:** Jeder Rang schaltet sichtbar etwas frei (neue Desktop-Farbe, neuer Kanal im NEON-Chat, Zugang zu Bonus-Challenges) und ist an Können geknüpft, nicht nur an Spielzeit.
5. **Erste 5 Minuten als Storyboard** ausarbeiten, bevor Code entsteht: jeder Klick, jede Zeile Text, jede mögliche Sackgasse.

---

## 5. Abdeckung: fehlende Grundkonzepte

| Bereich | Status im Konzept | Bewertung und Vorschlag |
|---|---|---|
| **Hilfesystem** | fehlt | *Kritisch für „allein zu Hause“.* Gestaffelte Hinweise: (1) Richtung („Schau dir die Fotos genauer an“), (2) konkreter Tipp („Der Hund heißt im Post anders als im Profil“), (3) Lösung mit Erklärung. Nyx bietet Hilfe proaktiv nach Fehlversuchen oder Inaktivität an. Keine Sackgassen, keine Strafe für Hinweise. |
| **Feedback / Fehlerkultur** | fehlt | Hacken *ist* Ausprobieren und Scheitern. Fehlversuche als Daten rahmen („Nicht das Passwort – aber jetzt wissen wir, dass es kein Geburtsdatum ist“). Jede Eingabe bekommt eine sinnvolle Reaktion. Kein Game Over, keine Leben. |
| **Session-Länge / Spielzeit** | nur Prototyp (20–30 Min.) | Gesamt grob 10 Kapitel × 20–40 Min. ≈ 4–6 Stunden. Kapitel in **Missionen von 10–15 Minuten** mit automatischem Speichern und natürlichen Pausenpunkten teilen (kein Cliffhanger-Zwang, passend zur Sucht-Kritik). |
| **Lernerfolgskontrolle** | fehlt | Eingebettet statt Test: Spätere Rätsel setzen früheres Wissen voraus; „Erklär's dem neuen NEON-Mitglied“-Momente; optionaler Handbuch-Check am Kapitelende. Ohne Telemetrie weiß das Team allerdings nicht, ob gelernt wird – siehe offene Fragen. |
| **Wiederspielwert** | fehlt | Für ein Storyspiel nicht zentral. Günstige Hebel: Bonus-Challenges, freies „Sandbox-Terminal“ nach dem Finale, andere Entscheidungen, Errungenschaften für alternative Lösungswege. |
| **Barrierefreiheit** | fehlt | Dunkles Neon-Design ist kontrastanfällig. Mindestens: WCAG-AA-Kontrast, skalierbare Schrift, Legasthenie-freundliche Schriftoption, keine Information nur über Farbe, reduzierte Bewegung/Glitch-Effekte abschaltbar, vollständige Tastaturbedienung, Vorlesefunktion. Screenreader im Fake-Desktop ist schwierig – früh mitdenken, nicht nachrüsten. |
| **Diversität** | teilweise (Nyx neutral) | Hacking ist stark männlich konnotiert; Mädchen verlieren um 12–14 oft das Interesse an Informatik. Gegenmittel: diverse NEON-Mitglieder (Alter, Geschlecht, Herkunft), Avatar/Pronomenwahl, gesellschaftliche Themen prominent (sie sprechen breiter an), kein Hoodie-Klischee. Einfache Sprache auch für Kinder mit Deutsch als Zweitsprache. |
| **Jugendschutz** | implizit | Keine Gewalt, keine Chats mit echten Menschen – gut. Zu klären: realistische Befehle sind unproblematisch, aber das Spiel sollte keine echten Angriffswerkzeuge gegen reale Ziele anleiten. Klare Trennung „im Spiel“ vs. „in echt nur mit Erlaubnis“. Hackername: Hinweis, keinen echten Namen zu verwenden. |
| **Datenschutz** | gut (nur lokal) | Sehr gute Grundentscheidung. Zu beachten: keine externen Fonts/CDNs/Analytics (DSGVO), Hosting-Logs minimieren, Impressum/Datenschutzerklärung kindgerecht. Risiko: `localStorage` geht auf Schulgeräten, im privaten Modus oder bei Browser-Bereinigung verloren – Export-Code daher prominent anbieten, nicht nur „optional“. |
| **Eltern-/Lehrkraft-Perspektive** | fehlt | Kinder finden das Spiel meist über Erwachsene. Diese brauchen eine Vertrauensseite: Was lernt mein Kind, wie lange dauert es, warum „Hacker“, was passiert mit Daten. Für Schulen später: Kapitelübersicht mit Lernzielen, Gesprächsanlässe. Für den Prototyp genügt eine kurze Info-Seite. |
| **Umfang und Realisierbarkeit** | unklar | 10 Kapitel × 3 Stufen + simuliertes Betriebssystem + Terminal-Emulator + Netzwerksimulation + Feed-Simulator + KI-Kapitel ist für ein kleines Team sehr viel. Besonders Kapitel 8: Ein echtes Sprachmodell bringt Kosten, Datenschutz- und Inhaltsrisiken; empfohlen ist ein **simulierter** Assistent mit vorbereiteten Antworten, an dem Prompt Injection gezeigt wird. Ziel sollte ein MVP mit 3–4 Kapiteln sein, das allein schon wertvoll ist. |
| **Playtesting** | fehlt | Mit echten Kindern beider Altersränder (10 und 15) testen, möglichst zu Hause-ähnlich ohne Hilfe. Dafür vorher festlegen, was beobachtet wird (Abbruchstellen, Hinweisnutzung, Verständnis). |

---

## 6. Gesamturteil

Das Konzept ist eine **gute Vision und ein guter Inhaltsplan**, aber noch **kein Gamedesign**. Was für einen aussagekräftigen Prototyp fehlt, ist nicht viel Text, sondern ein paar Entscheidungen, die alles Weitere prägen. Würde jetzt gebaut, entstünde mit hoher Wahrscheinlichkeit ein schön aussehender, textlastiger Prototyp, der die eigentlich riskanten Annahmen (Können 10-Jährige das allein? Macht der Loop Spaß? Funktioniert das Terminal für Anfänger:innen?) nicht testet. Gleichzeitig wären die Ethik-Probleme (Nyx, fehlende Autorisierung, Kapitel-1-Ziel) im Prototyp schon eingebaut und schwer wieder herauszulösen, weil sie die Story-Grundlage bilden.

Die nötige Vorarbeit ist überschaubar: Das sind Entscheidungen und ein Storyboard für 20–30 Minuten, keine Ausarbeitung aller zehn Kapitel.

---

## Priorisierte Liste

### Vor dem Prototyp klären
1. **Ethik-Rahmen der Story:** Wer erlaubt NEON das Hacken? Wie wird Kapitel 1 als autorisierter Test gerahmt? Kodex-Satz „nur mit Erlaubnis“. *Warum jetzt:* Prägt Prolog, Nyx' erste Nachrichten und den ersten Hack – also genau den Prototyp.
2. **Nyx-Rolle entschärfen und zum Lerninhalt machen** (Nyx überprüfen lassen, Rahmen außerhalb der Fiktion, ggf. Nyx als Jugendliche:r oder KI). *Warum jetzt:* Erster Eindruck für Kinder *und* Eltern.
3. **Core Loop und Kernmechaniken** festlegen (Liste von 5–7 Mechaniken; welche davon in Kapitel 1). *Warum jetzt:* Ohne das wird der Prototyp ein Text-Prototyp und testet die falsche Frage.
4. **Zielgerät und Eingabe:** Tastatur vs. Touch, Mindestbildschirmgröße. *Warum jetzt:* Bestimmt die UI-Architektur von Anfang an.
5. **Hilfe- und Feedbacksystem** (gestaffelte Hinweise, keine Sackgassen, Umgang mit Fehleingaben). *Warum jetzt:* Ist die Voraussetzung für „allein zu Hause spielbar“ und muss im Prototyp getestet werden.
6. **Stufenmodell vereinfachen:** Für den Prototyp genügen *eine* Hauptfassung, ein Schalter für Textmenge und ein optionaler Bonus-Auftrag. Benennung und Wechselbarkeit entscheiden. *Warum jetzt:* Drei vollständige Fassungen würden den Prototyp-Aufwand fast verdreifachen.
7. **Lernziele und Transfer-Moment für Kapitel 1** operationalisiert formulieren.
8. **Storyboard der ersten 5 Minuten und von Kapitel 1** (jede Nachricht, jeder Hinweis, die Passwort-Logik, mögliche Fehlwege).
9. **Playtest-Plan:** mit wem (mind. je 2–3 Kinder um 10 und um 15), was beobachten, wie oft.

### Kann später kommen
- Detailausarbeitung der Kapitel 2–9 (nur grob prüfen, dass Kernmechaniken tragen)
- Echte Dilemmata für Finale und Zwischenentscheidungen; Umfang der Story-Folgen
- Ambivalente Feedcorp-Figuren ausarbeiten
- Rang-Belohnungen und Tool-Freischaltplan über das ganze Spiel
- Programmieren als roter Faden ab Kapitel 2 planen
- Netzwerk-Visualisierung (Kapitel 3), Feed-Simulator (Kapitel 5), simulierter KI-Assistent (Kapitel 8)
- Vollständige Barrierefreiheit (Grundlagen wie Kontrast, Schriftgröße, abschaltbare Effekte aber schon im Prototyp)
- Eltern- und Lehrkraftmaterial (im Prototyp nur eine kurze Info-Seite)
- Wiederspielwert: Sandbox-Terminal, Bonus-Challenges, Errungenschaften
- Meta-Moment zu Belohnungssystemen im eigenen Spiel (Kapitel 6)
- Lernerfolgsmessung über die Spielinhalte hinaus

---

## Offene Fragen an dich

1. **Autorisierung:** Welche Variante gefällt dir: Bug-Bounty bzw. Whistleblowerin bei Feedcorp, Auftrag einer Behörde/Redaktion, Training an Nyx' eigenen Testsystemen – oder eine Mischung?
2. **Nyx:** Darf Nyx ein Kind/Jugendliche:r, ein Erwachsener oder eine KI sein? Und ist dir eine Szene recht, in der das Spiel ausdrücklich sagt „Trau Fremden im Netz nicht – auch mir nicht“?
3. **Zielgerät:** Wird das Spiel primär an Laptop/PC/Chromebook gespielt, oder müssen Tablets (Schul-iPads) voll unterstützt werden? Smartphones ausschließen – ja oder nein?
4. **Stufen:** Hängst du an drei getrennten Stufen mit eigenen Inhalten, oder ist „eine Hauptstory + Textmengen-Schalter + optionale Root-Challenges“ für dich akzeptabel?
5. **Team und Zeitrahmen:** Wer baut und schreibt das Spiel (Anzahl Personen, Zeitbudget)? Davon hängt ab, ob 10 Kapitel realistisch sind oder ein MVP mit 3–4 Kapiteln das Ziel sein sollte.
6. **Verbreitung:** Wie sollen Kinder das Spiel finden – über Eltern, Schulen, Jugendarbeit, direkt? Das bestimmt, wie wichtig Eltern-/Lehrkraftseiten früh sind.
7. **Messung:** Ist eine *freiwillige, anonyme* Rückmeldung (z. B. Abbruchstellen, Hinweisnutzung, ohne personenbezogene Daten) mit der „keine Daten auf Servern“-Linie vereinbar, oder läuft Evaluation ausschließlich über begleitete Playtests?
8. **Kapitel 8 (KI):** Soll ein echtes Sprachmodell eingebunden werden, oder ist ein simulierter Assistent in Ordnung?
9. **Playtester:innen:** Hast du Zugang zu Kindern im Alter 10–16 (eigene Kinder, Schulklasse, Jugendgruppe), mit denen der Prototyp getestet werden kann?
