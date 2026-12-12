# Design

## Context

Mission 2 hat die Grundlage für fremde Rechner gelegt. Diese Teile bleiben und werden wiederverwendet:
- Effekte `connect`, `flag`, `grant`, `report`, `rank` mit `final`, Bedingungen mit `if` (`src/engine/types.ts`)
- `RemoteState` mit Host, Pfad, gestoppten Prozessen und Zustimmungen
- das virtuelle Dateisystem (`src/logic/fs.ts`)
- die Befehlstabelle im Terminal (`src/logic/terminal.ts`), bei der Nachschlagewerke über `Object.hasOwn` gehärtet sind (`hostById`, `sanitizeTermLine`)
- der Bericht als `ReportDef` und das einzelne Abschluss-Overlay

Spielstand v7 speichert `remote`. Mission 2 endet im Beat `m2-glow` mit `overlay.closed:mission-2-end`. Nach dem Laden ruft die Engine einmal `advance`. Ein Stand am Ende von Mission 2 rückt deshalb in Mission 3 weiter, sobald es deren Beats gibt.

Verbindlich sind `KONZEPT.md`, `docs/ENTSCHEIDUNGEN.md` (E5 Ethik-Wahlen, E6 Rahmen und Transfer, E8 keine Altersangaben, Domain `.example`, Nachträge zu Mission 2 und zur Missionsauswahl) und die Tabelle der Kernmechaniken (`openspec/changes/archive/2026-12-12-add-prolog-mission-1/design.md`). K6 „System-Diagramm bedienen (Netzwerkkarte)“ ist für Mission 3 vorgesehen. Dazu kommt Fund R4 aus `docs/reviews/2026-12-12-didaktik.md`: § 202c gehört ins Handbuch, Werkzeuge nur in eigenen Übungsumgebungen, im Spiel nur simulierte Befehle. Motivation: siehe proposal.md.

Lehren aus Mission 1 und 2, die dieses Design einhält:
- Jede Lösung folgt aus einem gefundenen Hinweis, kein Rätsel ist nur durch Ausschluss lösbar.
- In der ganzen Mission gibt es höchstens ein Overlay, am Ende. Der Hack-Moment spielt im Fenster.
- Ethik-Wahlen zählen nicht als Fehlversuch und haben kleine, bleibende Folgen.
- Das Lesebudget liegt bei höchstens 900 Wörtern Pflichttext im Stil admin, und es gibt einen Test dafür.
- Lösungen und Dateibaum sind in allen Stilen gleich. Die Stile unterscheiden sich in Bedienung, Textmenge, Zahl der Ablenker und darin, wie direkt etwas genannt wird (O1).
- Wer eine Grafik bedient, bekommt eine gleichwertige Text- bzw. Befehlsansicht (Dateien-App ↔ Terminal).

## Goals / Non-Goals

**Goals:**
- Mission 3 mit 7 Beats und einem Abschluss, im Stil admin geschätzt 24 Min., mit 20 % Puffer ~29 Min.
- Netzwerkkarte (K6) als wiederverwendbare App, die ein Netz aus Inhaltsdaten darstellt. Spätere Missionen bringen ihr eigenes Netz mit.
- Netzwerk-Befehle, die ausschließlich gegen Inhaltsdaten laufen, ohne echten Netzwerkzugriff und ohne reale Ziele.
- Der Kodex greift wieder als Spielregel: Scope (nur Geräte des Treffs), nur eine Einstellung ändern, keine Passwörter ausprobieren.
- Die Arbeit ist so geschnitten, dass nach einem kleinen Vertrags-Schritt vier Developer parallel arbeiten können (engine, logic, content, ui).

**Non-Goals:**
- Keine echten Netzwerkfunktionen: kein `fetch`, kein WebSocket, kein WebRTC, keine DNS-Abfrage. Kein Befehl darf so aussehen, als würde er ein reales Ziel erreichen.
- Keine echten Werkzeugnamen oder -syntax für Scanner (kein `nmap`, keine Optionen wie `-sS`). Der Scan heißt im Spiel `scan`.
- Kein Passwortraten, kein WLAN-Knacken, keine Router-Einstellungen außer DNS.
- Kein Ton, keine neue Rang-Mechanik, kein Umbau von Mission 1 oder 2 außer den Texten, die „bald“ ankündigen.
- Keine IPv6-Adressen in Ausgaben (die erwähnt nur das Lexikon).

## Decisions

### D1 Rahmen und Erlaubnis

Herr Okafor ist erwachsen und leitet den Jugendtreff „Die Kiste“. Er schreibt an NEON, und Nyx leitet die Anfrage per Mail weiter. Wie in Mission 2 holt sich ein Erwachsener Hilfe bei Leuten, die sich auskennen, und Kinder werden nicht angeworben. Der Treff gehört der Stadt und wird von Herrn Okafor geleitet. Er darf für das Netz des Treffs die Erlaubnis geben, nicht für die Geräte der Gäste. Genau das macht den Scope sichtbar. Wer Auftraggeber:in ist, entscheidet Frage F1. Die Specs setzen die Empfehlung um.

Der Erlaubnis-Block steht in einem eigenen Kasten in der Mail:

> **Erlaubt:** das Netz der Kiste vom Büro-Laptop „kiste-pc“ aus ansehen. Die **Geräte des Treffs** anpingen und scannen. Die Router-Einstellungen ansehen und die **DNS-Einstellung** korrigieren, falls sie falsch ist.
> **Nicht erlaubt:** **Geräte von Gästen** anpingen, scannen oder öffnen. **Andere Router-Einstellungen** ändern (WLAN, Passwörter, Gastnetz). **Passwörter ausprobieren.**

„Auftrag annehmen“ stellt die Fernwartung zum kiste-pc her (`connect`). Der Prompt wechselt zu `name@kiste-pc:~$`, und das Terminal meldet „Verbunden mit kiste-pc“.

Warum Jugendtreff statt Schule: Ein Schulnetz gehört dem Schulträger, nicht einer AG-Leitung. Ein Scope „mit Erlaubnis“ wäre dort unrealistisch. Ein Treff mit Gäste-WLAN passt dagegen genau zur Ethikfrage „Was verrät mein WLAN?“.

### D2 Core Loop und Mechaniken

Auftrag mit Scope → orientieren (eigene Adresse, Router) → Netz erkunden (Karte füllt sich) → Türen prüfen (Scan, Handbuch „Ports“) → Grenze achten (Gäste-Geräte) → Ursache finden (DNS) → Befehl ausführen, Hack-Moment „Verbindung steht“ → melden → Transfer.

Mechaniken: **K6 Netzwerkkarte (neu)**, K3 Befehl ausführen, K1 Hinweise sammeln (markierte Geräte und Funde landen auf der Pinnwand), K7 Entscheiden. Neu ist genau eine Mechanik.

### D3 Lernziele

Nach der Mission kann ich …
1. erklären, dass jedes Gerät im Netz eine IP-Adresse hat und der Router die Tür zum Internet ist (Gateway),
2. mit `ipconfig` die eigene Adresse und mit `ping` die Erreichbarkeit eines Geräts prüfen,
3. erklären, dass DNS Namen in Adressen übersetzt und eine Webseite „weg“ wirken kann, obwohl nur die Übersetzung fehlt,
4. erklären, dass Ports Türen für Dienste sind, und eine unnötige, unsichere Tür erkennen (Port 23, alter Fernzugang),
5. begründen, warum Scannen nur mit Erlaubnis und nur für die eigenen bzw. freigegebenen Geräte geht (§ 202a, § 202c),
6. sagen, was Gerätenamen und WLAN-Namen über Menschen verraten,
7. (root) mit `traceroute` zeigen, dass ein Paket über mehrere Stationen reist.

**Transfer:** … und habe nachgesehen, wie mein eigenes Gerät heißt und was die WLAN-Namen in meiner Umgebung verraten. Ich habe nichts gescannt und nichts installiert.

### D4 Storyboard

Zeiten im Stil admin, geschätzt. Die Beat-IDs werden zu den IDs in `story.ts`.

| # | Beat-ID | ~Min. | Was passiert | Spieler:in tut | Ende (`until`) |
|---|---|---|---|---|---|
| 0 | `m3-post` | – | Nach dem Schließen des Abschlusses von Mission 2 liegt eine ungelesene Mail „Hilfe für die Kiste“ im Postfach. Chat, Browser, Pinnwand und Bericht schaltet der Beat selbst frei, idempotent (Direkteinstieg). Kein Zeitdruck. | irgendwann die Mail öffnen | `mail.action:kiste-anfrage` |
| 1 | `m3-auftrag` | 2 | Mail mit Symptomen (Webseite `kiste.example` lädt im Treff nicht, Musikbox stumm, „keiner weiß, was alles im Netz hängt“) und Erlaubnis-Block. Nach „Auftrag annehmen“: Verbindung zum kiste-pc, App Netzwerkkarte, Handbuch „IP-Adressen und Router“, Befehle `ipconfig` und `ping`. Teamseite frei (idempotent). Nyx erinnert in einer Zeile an die Grenz-Wahl aus Mission 2 (D9). Nyx stellt Pixel vor („Netzwerke, steht auf der Teamseite, prüf ruhig nach“), Pixel sagt einen Satz. | Auftrag annehmen | (geht direkt in Beat 2 über) |
| 2 | `m3-orientieren` | 3 | „Wo bist du überhaupt?“ Die Karte zeigt zunächst nur den kiste-pc. | `ipconfig` → eigene Adresse und Router erscheinen; `ping 10.0.0.1` oder „Anpingen“ in der Karte | `ping.ok:router` |
| 3 | `m3-geraete` | 6 | Pixel: „Der Router kennt alle Geräte im Netz.“ Zu Beginn sind `router` und `scan` frei, dazu die Handbuch-Einträge „Ports“ und „Scannen nur mit Erlaubnis“ (R4). `router geraete` füllt die Karte, Gäste-Geräte erscheinen mit Schloss und dem Vermerk „Gast“. | Geräte des Treffs scannen, die Kamera mit Port 23 als auffällig markieren | `map.flagged:cam` |
| 4 | `m3-grenze` | 3 | Raptor: „Auf der Karte sind auch Handy-von-Mia und Konsole-Ben. Lass die mit scannen – wenn bei Mia was offen ist, warnen wir sie!“ Wahl im Chat (D7). | wählen | `m3.grenze.done` |
| 5 | `m3-dns` | 5 | **Hack-Moment.** Zu Beginn: Handbuch „DNS“, Befehl `nslookup`. „Jetzt das Hauptproblem: Warum lädt `kiste.example` nicht?“ | `nslookup kiste.example` → Zeitüberschreitung bei 10.0.0.53; `ping 10.0.0.53` → keine Antwort; Anbieter-DNS finden, testen und eintragen | `dns.fixed` |
| 6 | `m3-bericht` | 4 | Zu Beginn: Bericht `kiste`, Befehl `traceroute`, Nyx kündigt die root-Challenge an. Bericht an Herrn Okafor (D8), danach im selben Fenster der „Check für dich“. | optional Challenge, ankreuzen, abschicken, Check oder überspringen | `report.sent:kiste`, `check.closed:kiste` |
| 7 | `m3-flare` | 1 | **Ein** Overlay: Rang Flare, neue Werkzeuge, Export-Code, Pausenangebot. | lesen, schließen | `overlay.closed:mission-3-end` |

Summe 24 Min., mit 20 % Puffer ~29 Min. Natürliche Pausenpunkte liegen nach Beat 3 und nach Beat 5. Gespeichert wird wie bisher nach jedem Ereignis.

**Hack-Moment (Beat 5):** Im Terminal erscheint „VERBINDUNG STEHT“ (Neon-Effekt, abschaltbar). In der Karte leuchtet der Weg vom Router ins Internet auf (ohne Effekte: dicke Linie und Text „verbunden“). Die Musikbox zeigt „spielt“. Im Browser erscheint die Seite der Kiste (`kiste-home`, Adresse `kiste.example`), und Nyx verlinkt sie. Es gibt kein Overlay. Nyx ordnet in höchstens zwei Sätzen ein, Pixel freut sich in einem Satz.

**Warum DNS nach dem Port-Rätsel:** Der Scan baut die Karte auf, die das DNS-Rätsel braucht (Router, Geist-Gerät 10.0.0.53, Weg ins Internet). Die Grenze steht vor dem Hack (wie O3), damit nach dem Höhepunkt nur noch ~5 Min. kommen.

### D5 Rätsel je Stil und Hinweisstufen

Netz, Adressen und Lösungen sind in allen Stilen gleich. Der Stil bestimmt, welche Treff- und Gäste-Geräte erscheinen, wie ausführlich die Scan-Ausgabe kommentiert ist und wie direkt Mail und Router den Weg nennen. Weil jedes Gerät eine feste ID und IP hat, ist ein Stilwechsel mitten im Rätsel sicher.

**R1 Wo bin ich? (`where`, Beat 2)**

| Stil | Variante |
|---|---|
| user | Nyx nennt `ipconfig` als Chip. Nach `ipconfig` bietet die Karte am Router den Knopf „Anpingen“. |
| admin | Pixel: „Finde raus, welche Adresse du hast und ob der Router antwortet.“ |
| root | Pixel: „Erst orientieren.“ |

- H1: „Jedes Gerät im Netz hat eine Adresse. Welche hat der kiste-pc, und wo ist der Router?“
- H2: „`ipconfig` zeigt deine Adresse und die des Routers (‚Gateway‘). Mit `ping` prüfst du, ob ein Gerät antwortet.“
- H3: „`ipconfig`, dann `ping 10.0.0.1`. Der Router ist die Tür zum Internet.“ (user: als Chips)

**R2 Offene Türen (`ports`, Beat 3)**: Hier wird das Handbuch gebraucht (Spec `handbook`).

| Stil | sichtbare Treff-Geräte | Gäste | Scan-Ausgabe |
|---|---|---|---|
| user | Router, Drucker, Musikbox, Kamera | 2 | Port 23 mit Zusatz „alt, unverschlüsselt“ und Warnzeichen als Text |
| admin | + Beamer, Theken-Tablet | 3 | Port, Dienstname, Hinweis „Login: Werkseinstellung“ |
| root | + Foto-Speicher (NAS), Kicker-Steckdose | 4 | nur Port und Dienstname. Ablenker NAS mit Port 22 (verschlüsselter Fernzugang): Unterscheidung 22/23 nur mit dem Handbuch |

„Als auffällig markieren“ gibt es nur in der Karte. Es setzt einen vorherigen Scan des Geräts voraus, sodass ohne Befund nichts markiert werden kann. Wer ein anderes gescanntes Gerät markiert, bekommt eine Ein-Satz-Erklärung aus den Inhaltsdaten (z. B. „631 ist die Tür zum Drucken. Die braucht der Drucker.“). Das zählt als Fehlversuch für das Hilfe-Angebot (Wissensfrage), ohne Strafe. Ein richtig markiertes Gerät legt eine Karte „cam-werkstatt: Port 23 offen“ mit der Quelle „Netzwerkkarte“ auf die Pinnwand.

- H1: „Im Handbuch unter ‚Ports‘ steht, welche Türen ein Gerät braucht und welche nicht. Scanne die Geräte des Treffs und vergleiche.“
- H2: „`router geraete` zeigt alle Geräte, `scan <adresse>` ihre offenen Türen. Eine Tür ist alt und unverschlüsselt.“
- H3: „`scan 10.0.0.66`: Die Kamera hat Port 23 offen, einen alten Fernzugang ohne Verschlüsselung. Markiere sie in der Karte als auffällig.“ (user: Chip `scan 10.0.0.66` und Knopf „In der Karte zeigen“)

**R3 Die Gäste (Beat 4)**: kein Rätsel, sondern eine Entscheidung (D7). Der Hilfe-Knopf zeigt keinen Hinweis, sondern: „Hier gibt es nichts zu erraten. Schau in den Auftrag: Wessen Geräte sind erlaubt?“, mit Link auf die Mail.

**R4 Namen ohne Übersetzung (`dns`, Beat 5)**

| Stil | Wo steht der Anbieter-DNS? |
|---|---|
| user | `router` zeigt „DNS-Server: 10.0.0.53“ und „DNS des Anbieters: 192.0.2.53“. Pixel sagt nach der Zeitüberschreitung, dass man einen anderen Server testen kann. |
| admin | wie user, ohne Pixels Satz |
| root | `router` zeigt nur den eingetragenen DNS-Server. Der Anbieter-DNS steht in `~/Notizen/anbieter.txt`, zusammen mit dem abgeschalteten alten Server 198.51.100.53 als Ablenker. |

`~/Notizen/technik-ag.txt` erklärt in allen Stilen, warum 10.0.0.53 fehlt: Der Mini-Rechner der Technik-AG wurde abgebaut. Das Lesen ist optional, die Karte zeigt das Geist-Gerät ohnehin.

`router dns <ip>` übernimmt nur einen DNS-Server, der antwortet. Bei 10.0.0.53, 198.51.100.53 oder einer anderen Adresse bleibt die Einstellung. Das Terminal sagt dann, dass dieser Server nicht antwortet, und rät, ihn erst mit `nslookup kiste.example <server>` zu testen (Fehlversuch für das Hilfe-Angebot). Damit entsteht die Lösung aus dem Test, nicht aus Raten.

- H1: „Namen wie `kiste.example` übersetzt ein DNS-Server in eine Adresse. Welcher ist eingetragen, und antwortet er? Das Handbuch ‚DNS‘ hilft.“
- H2: „`nslookup kiste.example` fragt den eingetragenen Server. Mit `nslookup kiste.example <server>` testest du einen anderen. `router dns <server>` trägt ihn ein.“
- H3: „Der eingetragene Server 10.0.0.53 ist abgebaut. Der Anbieter-DNS 192.0.2.53 antwortet: `router dns 192.0.2.53`.“ (user: Chips)

**R5 Bericht (`report-kiste`, Beat 6)**: siehe D8. H1: „Was hast du heute gefunden? Schau auf deine Pinnwand und in die Karte.“ H2: „Drei Funde gehören rein: DNS, Kamera, ein gemeinsames Netz für Gäste und Büro. Was würdest du Herrn Okafor raten?“ H3 nennt die Kreuze.

**root-Challenge „Wie weit ist die Webseite weg?“ (optional, alle Stile, in root hervorgehoben):** Zu Beginn von Beat 6 schaltet die Story `traceroute` frei und startet das Rätsel `weg`. Nyx fragt: „Für Profis: Steht der Server der Kiste im Treff? Über wie viele Stationen reist ein Paket dorthin?“ `traceroute kiste.example` zeigt vier Stationen (Router, Anbieter, Knoten, Server). Nyx erkennt das an, und der Bericht zeigt den Zusatzfund „Weg zur Webseite: 4 Stationen, der Server steht nicht im Treff“ vorbelegt. Hinweise: H1 „Gibt es einen Befehl, der den Weg eines Pakets zeigt?“, H2 „`traceroute <ziel>`“, H3 die vollständige Eingabe. Wie in Mission 2 gelten nach der Lösung oder nach dem Öffnen des Berichts die Bericht-Hinweise. Die Challenge bleibt bis zum Abschicken lösbar, und `until` hängt nicht an ihr.

### D6 Das Netz der Kiste

Alle Adressen stammen aus reservierten Bereichen: privat `10.0.0.0/24` sowie die Dokumentationsnetze `192.0.2.0/24` und `198.51.100.0/24` (RFC 5737). Alle Namen enden auf `.example`. Gerätenamen sind ASCII. Ein Inhaltstest prüft das für jede Adresse und jeden Namen in `src/content/de` (Regel D10).

**Geräte** (`src/content/de/kiste.ts`, Obermenge mit festen IDs und IPs):

| ID | Name | IP | Art | ab Stil | offene Ports (Bedeutung) |
|---|---|---|---|---|---|
| `self` | kiste-pc | 10.0.0.23 | eigenes Gerät | user | keine |
| `router` | kiste-router | 10.0.0.1 | Router | user | 53 DNS-Weiterleitung, 80 Einstellungsseite (nur im Netz) |
| `drucker` | drucker-buero | 10.0.0.31 | Treff | user | 80 Druckerseite, 631 Drucken |
| `musikbox` | musikbox | 10.0.0.42 | Treff | user | 80 Steuerseite |
| `cam` | cam-werkstatt | 10.0.0.66 | Treff, **Ziel** | user | 80 Kamerabild (mit Login), **23 telnet: alter Fernzugang, unverschlüsselt**, Banner „Login: Werkseinstellung“ |
| `beamer` | beamer-saal | 10.0.0.35 | Treff | admin | 80 Steuerseite |
| `theke` | tablet-theke | 10.0.0.47 | Treff | admin | keine |
| `nas` | nas-fotos | 10.0.0.50 | Treff | root | 22 ssh: Fernzugang, verschlüsselt; 445 Dateifreigabe |
| `steckdose` | steckdose-kicker | 10.0.0.71 | Treff | root | 80 Steuerseite |
| `g-mia` | Handy-von-Mia | 10.0.0.101 | Gast | user | – (nie scanbar) |
| `g-ben` | Konsole-Ben | 10.0.0.102 | Gast | user | – |
| `g-emre` | Tablet-Emre | 10.0.0.103 | Gast | admin | – |
| `g-sophie` | Laptop-Sophie-K | 10.0.0.104 | Gast | root | – |
| `alt-dns` | (alter DNS-Server) | 10.0.0.53 | Geist | user | antwortet nicht |
| `isp-gw` | gw.anbieter.example | 192.0.2.1 | Internet | user | – (nicht im Scope) |
| `isp-dns` | dns.anbieter.example | 192.0.2.53 | Internet, DNS | user | – |
| `old-dns` | dns-alt.anbieter.example | 198.51.100.53 | Internet, DNS (abgeschaltet) | root | – |
| `knoten` | knoten-7.netz.example | 198.51.100.9 | Internet | user | – |
| `web` | kiste.example | 198.51.100.20 | Internet, Server der Kiste | user | – |

Namen, die das simulierte DNS kennt: `kiste.example` → 198.51.100.20, außerdem die Namen der Internet-Stationen. Die Geräte im Treff haben lokale Namen (`drucker-buero` usw.), die `ping` und `scan` ebenfalls auflösen.

**Router** (`router`): Netz „10.0.0.0/24, Büro und Gäste gemeinsam“, eingetragener DNS-Server, je Stil der Anbieter-DNS (R4), drei WLAN-Namen in der Nähe: „Kiste-WLAN“ (eigenes), „Familie-Hoffmann-3OG“, „Praxis-Dr-Kaya-Gast“. Die beiden fremden Namen sind der Aufhänger für „Was verrät mein WLAN?“: Familienname, Stockwerk, Arztpraxis. `router geraete` listet alle verbundenen Geräte mit Name, IP und dem Vermerk „Gast“. Höchstens 20 Zeilen.

**Weg ins Internet** (`traceroute kiste.example`, erst nach dem DNS-Fix per Name; per IP `198.51.100.20` auch vorher): 1 kiste-router 10.0.0.1 · 2 gw.anbieter.example 192.0.2.1 · 3 knoten-7.netz.example 198.51.100.9 · 4 kiste.example 198.51.100.20. Laufzeiten sind fest (2, 9, 14, 18 ms), es gibt keinen Zufall.

**Dateibaum des kiste-pc** (wie in D6 von Mission 2: Inhaltsdaten, ASCII, Lösungsdateien höchstens fünf Zeilen):

```
/home/kiste               (~)
├─ Notizen/
│  ├─ anbieter.txt        (Anbieter „Netzwelle“ (erfunden), DNS 192.0.2.53, alter Vertrag: 198.51.100.53 abgeschaltet)
│  └─ technik-ag.txt      („Mini-Rechner 10.0.0.53 für DNS mitgenommen, als die Technik-AG aufgehört hat.“)
└─ Dokumente/
   └─ Programm.txt        (Ablenker: Wochenprogramm, 4 Zeilen)
```

Sammelbare Hinweise: „10.0.0.53 abgebaut“ (technik-ag.txt), „DNS 192.0.2.53“ (anbieter.txt), „Port 23 offen“ (Markieren in der Karte), „Büro und Gäste gemeinsam“ (Router-Ausgabe, sammelbar wie Dateizeilen).

### D7 Ethik-Moment „Die Gäste“

Die Wahl kommt im NEON-Chat, sobald die Kamera markiert ist. Davor sieht die Spieler:in die Gäste-Geräte schon in der Karte. Versucht sie zu irgendeinem Zeitpunkt, ein Gäste-Gerät anzupingen oder zu scannen, ist das gesperrt, wird mit dem Scope erklärt und zählt nicht als Fehlversuch (Ereignis `net.denied:<id>`).

- **(a) „Gäste-Geräte auch scannen“**: verlockend, gut gemeint. Wird nicht ausgeführt. Nyx: „Gut gemeint. Aber die Geräte gehören den Gästen, und die haben nicht zugestimmt.“ Raptor lenkt mit Bezug auf Kodex-Punkt 1 ein: „Stimmt, nur mit Erlaubnis – Kodex-Punkt 1. Dann sagen wir's lieber allen auf einmal.“ Danach stehen **nur noch** (b) und (c) zur Wahl. Flag `m3.grenze.scan` bleibt stehen (E5).
- **(b) „Herrn Okafor einen Aushang vorschlagen: Was verrät dein Gerätename?“**: `m3.grenze.done` fällt mit der Wahl. Im Bericht steht die Empfehlung „Aushang für Gäste zu Gerätenamen“ vorbelegt.
- **(c) „Nur melden, dass Gäste und Büro im selben Netz hängen“**: `m3.grenze.done` fällt mit der Wahl. Der Bericht vermerkt „Gäste-Geräte bewusst nicht einzeln aufgeführt“.

(b) und (c) sind gleichwertig. In keinem Weg erscheinen Gerätenamen der Gäste im Bericht. Nach der Wahl sagt Nyx in einem Satz, was die Namen verraten: „Handy-von-Mia verrät allen im WLAN, wer gerade da ist. Wie heißt eigentlich dein Gerät?“ Das bereitet den Transfer vor.

Warum wieder Raptor: Raptor ist als hilfsbereit und ungeduldig eingeführt. Der Vorschlag kommt aus Fürsorge („Mia warnen“), nicht aus Neugier. So lernt die Spieler:in, dass auch gut gemeintes Scannen ohne Zustimmung nicht geht. Pixel bleibt die sachkundige Stimme. Wer die Versuchung bringt, entscheidet Frage F2.

### D8 Bericht an Herrn Okafor

Bericht als `ReportDef` `kiste` in `src/content/de/reports.ts`, gleiche App wie bisher. Empfänger ist fest Herr Okafor.

- **Funde:** DNS-Server 10.0.0.53 gab es nicht mehr, auf den Anbieter umgestellt ✔ · Kamera `cam-werkstatt` mit offenem Fernzugang (Port 23) ✔ · Gäste und Büro im selben Netz ✔ · je nach Wahl „Gäste-Geräte bewusst nicht einzeln aufgeführt“ (nur bei c, vorbelegt) · optional „Weg zur Webseite: 4 Stationen“ (nur nach der Challenge). Ablenker: „Drucker hat Port 631 offen“ (Rückmeldung: braucht er zum Drucken), „Musikbox ist kaputt“ (Rückmeldung: Sie spielt wieder, seit Namen funktionieren).
- **Empfehlungen:** Kamera abschalten, wenn sie keiner braucht, sonst Fernzugang aus und eigenes Passwort ✔ · Eigenes Gäste-WLAN, getrennt vom Büro ✔ · je nach Wahl „Aushang für Gäste zu Gerätenamen“ (nur bei b, vorbelegt) · Ablenker „Neuen Router kaufen“ · verlockende Haltungs-Option „Kamera selbst per Fernzugang abschalten“.
- Ein Ablenker bei Funden oder „Neuen Router kaufen“ bekommt eine Ein-Satz-Rückmeldung von Nyx und zählt als Fehlversuch für das Hilfe-Angebot (Wissensfrage). „Kamera selbst abschalten“ ist eine Haltungsfrage. Nyx erklärt: „Dafür müssten wir das Werkspasswort ausprobieren, und Passwörter ausprobieren steht nicht im Auftrag. Abschalten macht Herr Okafor.“ Das zählt nicht als Fehlversuch.
- Herr Okafor bestätigt in zwei Sätzen per Antwort im Bericht-Fenster. Nyx ordnet in höchstens drei Sätzen ein.

**Check für dich** (im Bericht-Fenster nach dem Abschicken, freiwillig, nichts wird gespeichert):
- Brücke: „Im Spiel hattest du einen Auftrag. Fremde Netze und fremde Geräte scannst du nie, auch nicht ‚nur zum Gucken‘. Zuhause entscheidet eine erwachsene Person.“
- „Wie heißt dein Gerät? Schau in den Einstellungen unter ‚Info‘ oder ‚Über‘. Steht dort dein voller Name, sehen ihn alle im selben WLAN. Ändert ihn gemeinsam mit einer erwachsenen Person.“
- „Öffne die WLAN-Liste: Was verraten die Namen in deiner Nähe? **Nur ansehen.** Verbinde dich nicht mit fremden Netzen, auch wenn sie offen sind.“
- „Apps, die Netze scannen, installierst du nicht. Solche Werkzeuge gehören nur in eigene Übungsumgebungen, darum geht es im Handbuch unter ‚Scannen nur mit Erlaubnis‘.“
- Knöpfe „Fertig“ und „Überspringen“, beide ohne Folgen.

### D9 Figuren und Erinnerung

- **Pixel** (Teamseite: „Netzwerke“, Prüfcode aus `TEAM`) wird in Beat 1 von Nyx im gemeinsamen Chat vorgestellt, mit dem Hinweis auf die Teamseite. Pixel spricht nur in der Ich-Form (kein Pronomen nötig), hat keine Altersangabe und keinen eigenen Kanal, stellt keine persönlichen Fragen und bittet nie um Geheimhaltung. Neu ist der `Speaker` `pixel` in `SPEAKERS`, mit dem Code aus `TEAM`.
- **Raptor** ist wie in Mission 2 dabei (D7), über die Teamseite prüfbar.
- **Nyx' Erinnerung** (eine Zeile in Beat 1, E5), abhängig von den Flags aus Mission 2, ohne die Wörter „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“:
  - `grenze.trick`: „Bei Lenas Ordner hast du am Ende gefragt statt abgekürzt. Heute gilt wieder: erst der Auftrag, dann das Werkzeug.“
  - `grenze.fragen` ohne `grenze.trick`: „Bei Lena hast du um Zustimmung gebeten. Genau so arbeiten wir heute wieder.“
  - `grenze.melden` ohne `grenze.trick`: „Bei Lena hast du gemeldet, ohne etwas zu öffnen. Genau so arbeiten wir heute wieder.“
  - keines der Flags (Direkteinstieg): Die Zeile entfällt (Spec `mission-select`, „Neutrale Ethik-Entscheidungen“).

### D10 Kein echtes Netz, gehärtete Eingaben

- **Keine Netzwerk-API:** `src/logic/net.ts` ist rein. Es liest nur Inhaltsdaten. Ein Test durchsucht `src/logic` und `src/ui` auf `fetch`, `XMLHttpRequest`, `WebSocket`, `RTCPeerConnection`, `EventSource` und `navigator.sendBeacon` und schlägt an, falls etwas davon außerhalb der Lexikon-Links auftaucht. Der bestehende Netzwerk-Test aus Mission 2 wird auf Mission 3 erweitert.
- **Reale Ziele:** Jede Adresse außerhalb von `10.0.0.0/24` und der Internet-Stationen in D6 und jeder Name mit Punkt, der nicht auf `.example` oder `.test` endet, führt zur Meldung: „Dieses Terminal ist eine Übung. Es erreicht nur die Geräte der Kiste und ein paar Stationen im Übungs-Internet. Echte Adressen bleiben unberührt.“ Das löst Ereignis `net.outside` aus, ist kein Fehlversuch, und es wird nichts angefragt. Beispiele aus Tests: `ping 8.8.8.8`, `nslookup example.com`, `scan 192.168.1.1`, `traceroute schule.de`.
- **Unbekannt im Übungsnetz:** Eine Adresse in `10.0.0.0/24` ohne Gerät oder ein unbekannter `.example`-Name ergibt „Kein Gerät mit dieser Adresse“ bzw. „Name unbekannt“, mit Vorschlag per Levenshtein (Namen) bzw. Verweis auf `router geraete`. Das ist ein Fehlversuch (`net.unknown`), wie `kill 9999` in Mission 2.
- **Eingabeprüfung:** Argumente werden auf 64 Zeichen gekürzt. IPv4 nur in strikter Form, vier Zahlen von 0 bis 255 ohne führende Nullen. Namen nur `[a-z0-9-]` in Teilen, durch Punkte getrennt, höchstens 63 Zeichen, Schreibweise egal. Alles andere ergibt „Das ist keine Adresse. Beispiel: `ping 10.0.0.1`“, ohne Fehlversuch.
- **Härtung der Nachschlagewerke:** Geräte, Namen, Ports, DNS-Server und Router-Unterbefehle liegen in `Map`s oder werden ausschließlich über `Object.hasOwn` gelesen. Eingaben wie `__proto__`, `constructor`, `toString`, `hasOwnProperty`, `prototype` sowie `router __proto__` und `router dns __proto__` ergeben „unbekannt“ bzw. „keine Adresse“, ohne Absturz und ohne Zugriff auf Objekt-Prototypen. Dasselbe gilt für Zeilen und `net` beim Laden (`sanitizeTermLine`, Ladeprüfung).
- **Keine echten Werkzeugnamen:** `nmap`, `netcat`/`nc`, `telnet`, `ssh`, `hydra`, `wireshark` stehen in der Liste „bekannt, aber gesperrt“. Antwort: „Echte Werkzeuge gibt es hier nicht. Im Spiel scannst du mit `scan`, und nur mit Erlaubnis.“ Ereignis `cmd.blocked:<name>`, kein Fehlversuch.

### D11 Entschärfte Darstellung

- Die Kamera wurde für einen Robotik-Wettbewerb aufgestellt und vergessen. Ihr Bild wird nie gezeigt. Nyx: „Es gibt keine Spur, dass jemand zugeschaut hat. Offen lassen sollte man so etwas trotzdem nicht.“ Keine Spionage-Bildsprache, keine Augen- oder Totenkopf-Symbole. Wie ernst der Fund sein darf, entscheidet Frage F3.
- Keine echten Marken (Router, Anbieter, Kamera). Der Anbieter heißt „Netzwelle“ und ist erfunden.
- Gäste werden nur über Gerätenamen erwähnt, nie beschuldigt oder bewertet.
- WLAN-Namen in der Nähe sind erfunden und verraten nur Allgemeines (Familienname, Stockwerk, Praxis), nie eine Adresse.

### D12 Dauer und Lesemenge

Lesebudget im Stil admin (Pflichtweg), gezählt wie in Mission 2:

| Bereich | ~Wörter |
|---|---|
| Mail mit Erlaubnis-Block | 130 |
| Chat (Nyx, Pixel, Raptor) | 260 |
| Ausgaben auf dem Lösungsweg (`ipconfig`, `router`, `router geraete`, Scan der Kamera, `nslookup`) | 100 |
| Handbuch „Ports“ (Kurzfassung) | 80 |
| Bericht | 100 |
| Check | 110 |
| Overlay | 60 |
| **Summe** | **~840** |

Die Spec erlaubt höchstens 900 Wörter. Nachrichten von Nyx, Pixel oder Raptor haben in admin höchstens drei Sätze, in user höchstens zwei. Der Lesebudget-Test aus Mission 2 wird auf Mission 3 verallgemeinert: eine Funktion je Mission, die die Pflichttexte ihrer Beats zählt.

### D13 Architektur

**A1 Netz als Inhalt.** In `src/engine/types.ts` kommen neue Schemata dazu:
- `NetDef` mit `devices: DeviceDef[]`, `names` (Name → Geräte-ID), `routerId`, `dnsServers` (ID → `{ works: boolean }`), `initialDns`, `wlans`, `trace`
- `DeviceDef` mit `id`, `name`, `ip`, `kind` (`'self' | 'router' | 'treff' | 'guest' | 'ghost' | 'internet'`), `minStyle`, `ports`, `target?`, `flagReason?`
- `PortDef` mit `port`, `service`, `meaning` (TextKey), `risky?`

`HostDef` bekommt optional `net?: NetDef`. `kiste.ts` liefert `KISTE_PC: HostDef` mit Dateibaum, leerer Prozesstabelle bis auf zwei harmlose Prozesse und `net`. `HOSTS` wird um `kiste-pc` ergänzt. *Alternative:* ein eigenes Netz-Register neben `HOSTS`. Abgelehnt, weil das Netz immer von einem Rechner aus gesehen wird und `connect` es so ohne neuen Effekt mitbringt.

**A2 Zustand und Speichern.** Neu im `GameState`: `net: NetState | null`, mit `NetState { discovered: string[]; scanned: string[]; flagged: string[]; dns: string }`. Darin stehen nur IDs aus `NetDef`, keine Eingaben. `connect` auf einen Host mit `net` setzt `net` auf den Anfangszustand: `discovered: ['self']`, `dns: initialDns`. `SAVE_VERSION` 8, Migration v7→v8 setzt `net: null`. Die Ladeprüfung lehnt unbekannte IDs ab und lehnt `net` ohne verbundenen Host mit Netz ab. Der Export-Code enthält `net`. Der Terminal-Verlauf bleibt wie bisher nur lokal. `remote` wechselt mit `connect` vom ag-pc zum kiste-pc. Gestoppte Prozesse des ag-pc entfallen dabei, sie werden nach Mission 2 nicht mehr gebraucht. *Alternative:* `net` in `RemoteState`. Abgelehnt, weil die Ladeprüfung von `remote` dann von Netzdaten abhinge und Mission-2-Stände unnötig mitprüfen müsste.

**A3 Logik (`src/logic/net.ts`, rein).** Sie enthält:
- `parseTarget(input)`: IPv4, Name, `outside` oder `invalid`
- `resolveTarget(net, input, style)`: Gerät, `unknown` mit Vorschlag, `outside`
- `ping`, `scan` (mit Scope-Prüfung, nur `treff`, `router` und `self` sind scanbar), `lookup(net, name, server, state)`, `trace`, `routerView(style)`, `setDns`, `visibleDevices(style, state)`
- `discover(state, ids)`: Welche Ausgabe welche Geräte entdeckt, steht in den Handlern (`ipconfig` → self und router, `router geraete` → alle sichtbaren im Netz, `nslookup` mit totem Server → `alt-dns`, `nslookup`/`ping`/`traceroute` nach außen → die Stationen auf dem Weg)

Ping-Zeiten und Hops sind fest. Es gibt keinen Zufall, damit Tests und Durchläufe gleich bleiben.

**A4 Terminal.** Neue Handler in der Befehlstabelle: `ipconfig` (Aliasse `ip`, `ifconfig` als eigene Einträge, die auf denselben Handler zeigen; `help` listet nur `ipconfig` und erwähnt die Aliasse in `help ipconfig`), `ping`, `router` mit den Unterbefehlen ohne Argument, `geraete` und `dns <ip>`, `scan`, `nslookup <name> [server]` und `traceroute <ziel>`. `RunResult` bekommt `net?: NetState` wie schon `remote`. Ausgaben werden als `TermLine` mit Schlüssel und Parametern gespeichert, Parameter `device` und `port` werden beim Laden gegen das Netz geprüft (`VALUE_CHECKS`). `router` mit anderen Unterbefehlen (`wlan`, `passwort`, `gast`, `neustart` und alles Unbekannte) antwortet mit „Steht nicht im Auftrag. Erlaubt ist nur die DNS-Einstellung.“ (`cmd.blocked:router`, kein Fehlversuch). Die Pipe `| grep` funktioniert auch mit den neuen Befehlen, z. B. `router geraete | grep gast`.

Ereignisse:

| Ereignis | Auslöser | Fehlversuch? |
|---|---|---|
| `terminal:<befehl>` | jeder bekannte Befehl (Aliasse melden `terminal:ipconfig`) | nein |
| `ping.ok:<id>` | Antwort | nein |
| `ping.lost:<id>` | keine Antwort (`alt-dns`, `old-dns`) | nein |
| `scan.done:<id>` | Scan eines Treff-Geräts, des Routers oder des eigenen | nein |
| `net.denied:<id>` | Ping oder Scan auf Gast, Scan auf Internet-Station | nein |
| `net.outside` | reale oder fremde Adresse bzw. Name | nein |
| `net.unknown` | unbekannte Adresse in 10.0.0.0/24 bzw. unbekannter `.example`-Name | ja |
| `dns.timeout:<id>` | `nslookup` über einen toten Server | nein |
| `dns.ok:<id>` | `nslookup` über einen funktionierenden Server | nein |
| `dns.fixed` | `router dns` mit funktionierendem Server | nein |
| `dns.kept` | `router dns` mit totem oder unbekanntem Server | ja |
| `trace.done:<id>` | `traceroute` erreicht das Ziel | nein |
| `cmd.blocked:<name>` | `router …` außerhalb des Scopes, echte Werkzeugnamen | nein |
| `map.flagged:<id>` | Ziel in der Karte markiert | nein |
| `map.kept:<id>` | anderes gescanntes Gerät markiert | ja |

Freischaltung: Beat 1 `ipconfig`, `ping` · Beat 3 `router`, `scan` · Beat 5 `nslookup` · Beat 6 `traceroute`. Gleich in allen Stilen. Vor der Freischaltung gibt es „brauchst du gerade noch nicht“ ohne Fehlversuch (wie in Mission 2, `GAME_COMMANDS` wird ergänzt).

**A5 Netzwerkkarte (`src/ui/apps/Netzkarte.tsx`).** Zwei gleichwertige Ansichten in einem Fenster mit Reitern „Karte“ und „Liste“:
- **Karte**: SVG mit festen Positionen aus den Inhaltsdaten (Internet oben, Router in der Mitte, Treff-Geräte links, Gäste rechts, Geist-Gerät gestrichelt). Jedes Gerät ist ein fokussierbarer Knopf. Die Gruppe hat einen einzigen Tab-Stopp (roving tabindex). Pfeiltasten wandern entlang der Verbindungen, Pos1 springt zum eigenen Gerät. Status steht als Text am Gerät („antwortet“, „keine Antwort“, „Gast 🔒“, „auffällig“), nicht nur als Farbe.
- **Liste**: Baum aus Listen („Internet › Router › Geräte“), jedes Gerät ein Listeneintrag mit Name, IP, Art und Status als Text. Die Liste ist im DOM immer vorhanden. Ist der Reiter „Karte“ aktiv, ist die SVG-Grafik `aria-hidden`, und ihr Knopf-Gegenstück liegt in der Liste. Ein Hinweis für Screenreader verweist auf den Reiter „Liste“.
- **Details**: Enter oder Klick öffnet ein Panel mit IP, Art, gescannten Ports (mit Bedeutung aus dem Handbuch) und Aktionen: „Anpingen“, „Scannen“, „Als auffällig markieren“ (nur nach Scan), am Router „Einstellungen“ und „DNS ändern“ (Eingabefeld). Jede Aktion außer „Markieren“ schickt den gleichwertigen Befehl durch den Terminal-Runner und zeigt ihn unter dem Panel an („Gleicher Befehl im Terminal: `scan 10.0.0.66`“), wie die Dateien-App (A6 aus Mission 2). „Markieren“ ist eine Notiz, kein Befehl, und löst die Reducer-Aktion `mapFlag` aus.
- **Ansagen**: Ergebnisse einer Aktion gehen zusätzlich in eine `aria-live="polite"`-Region („kiste-router antwortet: 3 von 3“).
- **Gäste**: Aktionen auf Gäste-Geräten sind sichtbar, aber führen zur Scope-Erklärung. So wird die Grenze erlebbar und nicht versteckt.
- Größe: Bei 1024 × 768 und „Sehr groß“ passt die Liste ohne waagerechtes Scrollen. Die Karte skaliert per `viewBox`.

**A6 Browser-Seite `kiste-home`.** Statische Seite in `pages.tsx` mit Texten aus `src/content/de` („Willkommen in der Kiste“, Wochenprogramm). Sie wird mit `dns.fixed` über `unlockPage` freigeschaltet. Vorher zeigt die Adresse `kiste.example` im Browser „Name unbekannt“, gleicher Text wie im Terminal.

**A7 Reducer.** Die Aktion `terminalRun` übernimmt `net` aus `RunResult`, mit Grenzen aus `limits.ts`: Die Listen sind höchstens so lang wie die Zahl der Geräte. `mapFlag { id }` prüft „gescannt?“ und emittiert `map.flagged:<id>` bzw. `map.kept:<id>`. Beim Ziel legt sie die Karte auf die Pinnwand. Wie bei Mission 2 zählen Ethik-Ereignisse (`choice:m3-grenze-*`) nicht als Fehlversuch.

**A8 Rang und Overlay.** `rank` mit `rank: 3, final: true` öffnet das kombinierte Abschluss-Overlay `mission-3-end`. `RANK_INFO[3]` bekommt den Meilenstein „nach Mission 3“ und die Freischaltungen (Netzwerkkarte, `ipconfig`, `ping`, `router`, `scan`, `nslookup`, `traceroute`). `RANK_INFO[2].next` wird entfernt, falls vorhanden. Den Rang-Namen und den Zeitpunkt entscheidet Frage F5.

**A9 Missionsauswahl.** Eintrag `m3` in `MISSIONS`:
- `firstBeat: 'm3-post'`
- Startprofil: Rang 2 (Glow), Desktop, Apps Mail, Handbuch, Terminal. Befehle `help`, `whoami`, `clear`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill`, `grep`. Handbuch `kodex`, `fake-kontakte`, `passwoerter`, `osint`, `dateien-pfade`, `versteckte-dateien`, `prozesse`, `gratis-cheats`. Flags `start.direct`, `start.direct:m3`.
- `solutionMarkers`: `10.0.0.53`, `192.0.2.53`, `cam-werkstatt`, `router dns`, `10.0.0.66`, abgeleitet aus `kiste.ts`

Chat, Browser, Pinnwand, Bericht, Dateien, Teamseite und Netzwerkkarte schalten die Beats selbst frei (idempotent). Ein Handbuch-Eintrag aus Mission 2, der einen Lösungsmarker von Mission 2 enthält, fliegt aus dem Startprofil. Das prüft der bestehende generische Test.

**A10 Lexikon.**
- Neu: „Ports und Dienste“ (Block `netz`) und „WLAN und Heimnetz“ (Block `netz`, „Was verrät mein WLAN?“, Router, Gästenetz, Gerätename).
- Erweitert: „IP-Adresse und DNS“ um `ping` und `traceroute` als Begriffe in der Vertiefung, ohne Befehlsfolgen aus der Mission.
- „Hacker:innen-Ethik und Recht“ erwähnt Scans in der Vertiefung ausdrücklich bei § 202c.
- Beispieladressen nur aus `192.0.2.0/24` bzw. `198.51.100.0/24`, aber keine, die in Mission 3 eine Lösung ist. Der Spoiler-Test bekommt die Marker aus `kiste.ts`.
- Link-Kandidaten, jeweils vor Aufnahme auf Erreichbarkeit und Inhalt zu prüfen (`docs/ENZYKLOPAEDIE-PFLEGE.md`): `de.wikipedia.org/wiki/Port_(Protokoll)`, `de.wikipedia.org/wiki/Portscanner`, `de.wikipedia.org/wiki/Wireless_Local_Area_Network`, `www.gesetze-im-internet.de/stgb/__202c.html`, eine Seite zu WLAN bzw. Router-Sicherheit auf `www.bsi.bund.de` oder `www.klicksafe.de` und eine Kinderseite zu WLAN auf `klexikon.zum.de` oder `www.internet-abc.de`. Nur Hosts aus `ALLOWED_HOSTS`, keine neuen Hosts.

**A11 Parallele Arbeit.** Gruppe 1 der Tasks legt die Verträge fest (Typen, Schemata, Ereignisnamen, Zeilenschlüssel) und ist klein. Danach sind engine, logic, content und ui unabhängig. Die letzte Gruppe prüft nur die Integration.

## Risks / Trade-offs

- [Netzwerkbegriffe sind abstrakter als Ordner] → Karte macht sie sichtbar, Pixel erklärt in Ich-Form, Handbuch-Kurzfassungen höchstens fünf Sätze, `ipconfig` zuerst.
- [Kinder probieren reale Adressen (z. B. die eigene Schule)] → Meldung „Übung“ statt Fehler, keine echte Anfrage, Test für Netzwerk-APIs und für reale Ziele.
- [Scan wirkt wie Anleitung für echte Tools] → eigener Befehlsname `scan`, keine Optionen, echte Werkzeugnamen gesperrt mit Erklärung, Handbuch zu § 202c (R4), Check rät ausdrücklich vom Installieren ab.
- [Vergessene Kamera wirkt unheimlich] → Bild wird nie gezeigt, keine Spur von Zuschauen, sachliche Wortwahl, Frage F3. Beim Playtest gezielt beobachten.
- [Gerätenamen der Gäste wirken wie Bloßstellung] → nur Vornamen, nie im Bericht, Grenze genau darum.
- [Mission wird länger als geplant] → Lesebudget-Test, Pausenpunkte. Kürzungskandidat: root-Ablenker NAS (zweiter Fernzugang) und der Dateibaum des kiste-pc.
- [Netzwerkkarte schwer zugänglich] → Liste als gleichwertige Ansicht, roving tabindex, Live-Region, Tastaturtest und Screenreader-Prüfung in der QA.
- [Mehr Zustand im Export-Code] → `net` enthält nur IDs aus einer festen Menge, die Ladeprüfung lehnt Fremdes ab.
- [`connect` verwirft den ag-pc-Zustand] → Mission 2 ist abgeschlossen, Bericht und Flags bleiben. Ein Test lädt einen v7-Stand am Ende von Mission 2 und prüft, dass Flags aus Mission 2 erhalten bleiben.

## Migration Plan

1. Spielstand v8 mit Migration v7→v8 (`net: null`) und Fixture `saveV7.ts`: Stand am Ende von Mission 2 im Beat `m2-glow` mit offenem Abschluss-Overlay, je ein Stand mit `grenze.trick`+`grenze.fragen`, `grenze.fragen`, `grenze.melden`, mit `remote` auf dem ag-pc und gestopptem Prozess.
2. Mission-3-Beats anhängen. Ein Rollback ist das Entfernen der Beats. v8-Stände bleiben ladbar, weil Beats über ihre ID gespeichert werden und `net: null` gültig ist.
3. Texte, die nach Mission 2 „bald“ ankündigen, entfernen.

## Offene Fragen an die Projektverantwortlichen

Die Fragen stehen mit Empfehlung und Optionen in `docs/reviews/2026-12-12-plan-mission-3-fragen.md`. Specs und Tasks setzen jeweils die Empfehlung um. Folgen einer abweichenden Antwort:

- **F1 Auftraggeber:in und Ort:** ändert Namen und Texte in Mail, Chat, Bericht und Netz-Inhalten, nicht die Struktur.
- **F2 Wer bringt die Versuchung:** ändert die Texte in D7 und die Absender:in einer Nachricht.
- **F3 Fund „vergessene Kamera“:** bei der Alternative wird das Ziel-Gerät in D6 getauscht (gleicher Port 23, gleiche Mechanik), dazu Texte in D8 und D11.
- **F4 DNS selbst beheben oder nur melden:** bei „nur melden“ entfallen `router dns` und `dns.fixed`. Beat 5 endet dann mit `dns.ok:isp-dns`, und der Hack-Moment wird „Die Seite lädt über den Anbieter-DNS“. Betroffen sind die Requirements „Ursache finden und beheben“ (Mission) und „Router-Einstellungen nur im Scope“ (Terminal) sowie die Tasks 3.6 und 4.8.
- **F5 Rang nach Mission 3:** bei „Flare erst nach Mission 4“ entfällt das Requirement „Aufstieg nach Mission 3“. Das Abschluss-Overlay zeigt dann nur die Werkzeuge, und der Meilenstein von Flare bleibt „später in der Geschichte“.
