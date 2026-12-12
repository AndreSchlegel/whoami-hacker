# Proposal

## Why

Prolog, Mission 1 und Mission 2 sind fertig. Die Spieler:in kann Passwörter einschätzen, sich im Dateibaum bewegen und Prozesse anhalten. Wie Rechner miteinander sprechen, kommt bisher nur im Lexikon vor. Mission 3 „Wege durchs Netz“ schließt diese Lücke (KONZEPT.md, Abschnitt „Missionen“, Zeile 3). Sie führt die Kernmechanik K6 ein: eine Netzwerkkarte, die man bedient wie ein Werkzeug. Der Ethik-Teil „Was verrät mein WLAN?“ führt zur eigenen Umgebung. Der Fund R4 aus dem Didaktik-Review (§ 202c, Werkzeuge nur in eigenen Übungsumgebungen) wird hier fällig, weil zum ersten Mal ein Netzwerk-Scan vorkommt.

## What Changes

- **Mission 3 „Wege durchs Netz“** (~24 Min. geschätzt im Stil admin, mit 20 % Puffer ~29 Min., 8 Beats): Herr Okafor, der erwachsene Leiter des Jugendtreffs „Die Kiste“, bittet NEON um Hilfe. Die Webseite des Treffs lädt im Treff nicht, und die Musikbox spielt nicht mehr. Außerdem weiß niemand genau, welche Geräte noch im Netz hängen. Mit schriftlicher Erlaubnis samt Scope erkundet die Spieler:in das Netz der Kiste vom Büro-Laptop „kiste-pc“ aus. Sie findet eine vergessene Werkstatt-Kamera mit offenem, unverschlüsseltem Fernzugang. Sie erkennt, dass der eingetragene DNS-Server nicht mehr existiert, behebt genau diese eine Einstellung und meldet alles Weitere an Herrn Okafor.
- **Netzwerkkarte (K6, neue App):** zeigt die Geräte im Netz und den Weg ins Internet. Geräte erscheinen erst, wenn sie entdeckt sind. Jede Aktion in der Karte (anpingen, scannen, als auffällig markieren, Router-Einstellung) zeigt den gleichwertigen Terminal-Befehl und läuft über denselben Terminal-Runner. Die Karte ist vollständig per Tastatur bedienbar und hat für Screenreader eine gleichwertige Listenansicht.
- **Neue simulierte Terminal-Befehle:** `ipconfig` (auch `ip` und `ifconfig`), `ping`, `router`, `scan`, `nslookup` und `traceroute`. Sie werden gestaffelt freigeschaltet (Beat 1, 3, 5, 6), gleich in allen Stilen. Alle wirken nur auf das simulierte Netz und stellen keine echte Verbindung her. Reale Adressen und Namen werden freundlich abgewiesen. Gegen Eingaben wie `__proto__` sind alle Nachschlagewerke gehärtet (`Object.hasOwn`).
- **Ethik-Moment „Gäste-Geräte“:** Die Netzwerkkarte zeigt auch die Handys und Konsolen der Gäste, mit Namen wie „Handy-von-Mia“. Raptor schlägt aus Hilfsbereitschaft vor, sie ebenfalls zu scannen. Die Wahl hat keine Folgen im Sinne eines Fehlversuchs, bleibt aber als Flag stehen und erscheint im Bericht (E5). Scans auf Gäste-Geräte sind jederzeit gesperrt und werden mit dem Scope erklärt.
- **Transfer „Was verrät mein WLAN?“:** freiwilliger „Check für dich“ nach dem Bericht. Gerätenamen und WLAN-Namen in der Umgebung ansehen, nichts installieren, nichts scannen, Änderungen nur mit einer erwachsenen Person.
- **Drittes NEON-Mitglied Pixel** (Rolle „Netzwerke“, steht schon auf der Teamseite) im gemeinsamen Chat, von Nyx vorgestellt, über die Teamseite prüfbar, ohne Altersangabe und ohne Privatchat. Nyx erinnert in einer Zeile an die Grenz-Wahl aus Mission 2.
- **Handbuch:** vier neue Einträge, nämlich „IP-Adressen und Router“, „Ports“, „DNS“ und „Scannen nur mit Erlaubnis“. Der letzte nennt § 202a und § 202c StGB (R4). Der Eintrag „Ports“ wird im Port-Rätsel gebraucht.
- **Lexikon:** neue Artikel „Ports und Dienste“ und „WLAN und Heimnetz“, Erweiterung von „IP-Adresse und DNS“ um `ping` und `traceroute` als Begriffe, ohne Befehlsfolgen aus der Mission. Links nur auf Hosts der Whitelist.
- **Bericht an Herrn Okafor** als Inhaltsdaten (`ReportDef`), mit Ablenkern und der verlockenden Haltungs-Option „Kamera selbst per Fernzugang abschalten“.
- **Optionale root-Challenge „Wie weit ist die Webseite weg?“** mit `traceroute`.
- **Rang Flare** nach Mission 3 (Vorschlag, Frage F5), im selben einzigen Abschluss-Overlay wie Mission 2.
- **Missionsauswahl:** Mission 3 erscheint automatisch und hat ein Startprofil ohne Lösungen aus Mission 1 und 2.
- **Spielstand v8** mit Migration v7→v8 (`net: null`) und neuer Fixture `saveV7.ts`. Stände vom Ende von Mission 2 laufen nahtlos in Mission 3 weiter.

Nicht Teil dieses Changes: echte Netzwerkfunktionen jeder Art, WLAN-Passwörter knacken, Router-Einstellungen außer DNS, Mission 4, Ton.

## Capabilities

### New Capabilities
- `missions/wege-durchs-netz`: Ablauf, Rätsel, Ethik-Moment, Bericht, Transfer und Abschluss von Mission 3.
- `network-map`: die Netzwerkkarte als App, mit Entdecken, Aktionen, Tastatur- und Screenreader-Bedienung. Sie ist wiederverwendbar für spätere Missionen.

### Modified Capabilities
- `terminal`: Netzwerk-Befehle, Schutz vor echten Zielen und vor manipulierten Eingaben, gesperrte Router-Befehle, Freischaltung je Beat.
- `fake-desktop`: drittes NEON-Mitglied im Chat, Desktop-Symbol der Netzwerkkarte.
- `handbook`: Einträge zu Mission 3, Pflicht-Hinweis auf § 202c beim Scannen.
- `encyclopedia`: Artikel zu Mission 3; Hinweis auf § 202c, wo es um Scans geht; nur reservierte Adressen in Beispielen.
- `hint-system`: Hinweisstufen für Kartenrätsel.
- `progression`: Aufstieg zu Flare nach Mission 3, Meilenstein von Flare.
- `mission-select`: Startprofil und Lösungsfreiheit für Mission 3.
- `save-system`: Netzwerkzustand speichern, Weiterspielen vom Ende von Mission 2.

## Abhängigkeiten

Keine offenen Changes. Voraussetzung ist der Stand auf `main` mit Spielstand v7. Vor der Umsetzung müssen die Fragen F1–F5 in `docs/reviews/2026-12-12-plan-mission-3-fragen.md` beantwortet sein. Die Specs setzen jeweils die empfohlene Option um. Weicht eine Antwort ab, werden Texte und Namen angepasst, die Struktur bleibt gleich (siehe design.md, „Offene Fragen“).

## Impact

- `src/engine`: Zustand `net` und eine Reducer-Aktion für das Netz-Ergebnis des Terminals. Keine neuen Effekt-Typen, `connect`, `flag` und `unlockPage` werden wiederverwendet. Neu sind die Werte `HostId` `kiste-pc`, `Speaker` `pixel`, `AppId` `netzkarte`, `PageId` `kiste-home` und `MissionId` `m3`. `SAVE_VERSION` 8 mit Migration und Ladeprüfung.
- `src/logic`: `net.ts` (rein: Adressen prüfen, Ziele auflösen, Ping, Scan, DNS, Traceroute, Router), Terminal-Handler für sechs Befehle, Härtung der Nachschlagewerke.
- `src/content/de`: `kiste.ts` (Netz, Geräte, Ports, DNS, Dateibaum des kiste-pc), Beats, Mail mit Erlaubnis-Block, Texte in drei Stilfassungen, Hinweise, Handbuch, Lexikon, Bericht, Rang, Missionsauswahl.
- `src/ui`: App Netzwerkkarte (Grafik und Liste), Aktionen, Hack-Effekt „VERBINDUNG STEHT“, Webseite der Kiste im Browser.
- Keine neuen Abhängigkeiten, keine Netzwerkzugriffe, CSP unverändert.
