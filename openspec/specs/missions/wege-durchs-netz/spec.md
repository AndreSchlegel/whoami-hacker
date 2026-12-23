# wege-durchs-netz Specification

## Purpose

Legt Mission 3 „Wege durchs Netz“ fest. Der erwachsene Leiter eines Jugendtreffs gibt einen Auftrag. Darin erkundet die Spieler:in mit Erlaubnis das Netz des Treffs, findet eine unnötige offene Tür, achtet die Geräte der Gäste und behebt die eine erlaubte Einstellung. Danach meldet sie ihre Funde und überträgt die Frage „Was verrät mein WLAN?“ auf die eigene Umgebung.

## Requirements

### Requirement: Auftrag mit Scope
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage des erwachsenen Treff-Leiters Herrn Okafor weiterleitet. Die Mail MUST einen Erlaubnis-Block enthalten. Erlaubt: das Netz vom kiste-pc aus ansehen, Geräte des Treffs anpingen und scannen, Router-Einstellungen ansehen und die DNS-Einstellung korrigieren. Nicht erlaubt: Geräte von Gästen anpingen, scannen oder öffnen, andere Router-Einstellungen ändern, Passwörter ausprobieren. Ohne Annahme startet die Mission nicht.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** liegt im Passwort-Manager ein aktiver Zugang für den kiste-pc, und die Netzwerkkarte wird freigeschaltet

#### Scenario: Erlaubnis jederzeit nachlesen
- **WHEN** die Spieler:in während der Mission die Auftrags-Mail erneut öffnet
- **THEN** ist der Erlaubnis-Block unverändert lesbar

### Requirement: Natürlicher Einstieg nach Mission 2
Die Mission SHALL erst beginnen, wenn die Spieler:in nach dem Abschluss von Mission 2 die neue Mail selbst öffnet. Es MUST NOT einen Countdown oder eine Aufforderung außerhalb des Spiels geben.

#### Scenario: Pause zwischen den Missionen
- **WHEN** die Spieler:in nach Mission 2 das Spiel schließt und Tage später fortsetzt
- **THEN** wartet auf dem Desktop die ungelesene Mail des Jugendtreffs, ohne Zeitangabe oder Druck

### Requirement: Erinnerung an die Grenz-Wahl
Nyx SHALL zu Beginn der Mission in genau einer Zeile an die Grenz-Wahl aus Mission 2 erinnern. Die Zeile MUST davon abhängen, ob die Spieler:in damals zuerst Raptors Abkürzung, die Zustimmung oder das Melden gewählt hat. Sie MUST NOT beschämen. Ohne Wahl aus Mission 2 entfällt sie.

#### Scenario: Abkürzung war gewählt
- **WHEN** der Spielstand vermerkt, dass in Mission 2 zuerst Raptors Abkürzung gewählt wurde
- **THEN** sagt Nyx sinngemäß „Bei Lenas Ordner hast du am Ende gefragt statt abgekürzt. Heute gilt wieder: erst der Auftrag, dann das Werkzeug.“

#### Scenario: Zustimmung erbeten
- **WHEN** der Spielstand nur die Wahl „Frau Demir fragen“ vermerkt
- **THEN** sagt Nyx in einer Zeile, dass die Spieler:in damals um Zustimmung gebeten hat und heute genauso gearbeitet wird

#### Scenario: Ohne Wahl aus Mission 2
- **WHEN** der Spielstand keine Grenz-Wahl aus Mission 2 enthält
- **THEN** entfällt die Erinnerung, ohne dass ein Lob oder ein Vorwurf erscheint

### Requirement: Pixel stößt dazu
Nyx SHALL in Mission 3 das NEON-Mitglied Pixel (Netzwerke) im gemeinsamen Chat vorstellen und auf die Teamseite zum Prüfen verweisen, bevor Pixel zum ersten Mal schreibt. Pixel MUST in der Ich-Form schreiben und MUST NOT eine Altersangabe machen.

#### Scenario: Pixel wird vorgestellt
- **WHEN** die Spieler:in den Auftrag angenommen hat
- **THEN** schreibt Nyx, wer Pixel ist und dass Pixel auf der Teamseite steht, und danach schreibt Pixel einen Satz

### Requirement: Orientierung im Netz
Die Spieler:in SHALL herausfinden, welche Adresse der kiste-pc hat und welche der Router, und SHALL prüfen, ob der Router antwortet. Das geht im Terminal mit `ipconfig` und `ping` oder über die Netzwerkkarte.

#### Scenario: Router antwortet
- **WHEN** die Spieler:in nach `ipconfig` den Befehl `ping 10.0.0.1` eingibt
- **THEN** antwortet der Router dreimal, und die Netzwerkkarte zeigt kiste-pc und Router als verbunden

### Requirement: Offene Türen finden
Die Spieler:in SHALL die Geräte des Treffs über die Geräteliste des Routers entdecken und mit `scan` ihre offenen Ports sehen. Genau ein Gerät, die vergessene Werkstatt-Kamera, MUST einen unnötigen, unverschlüsselten Fernzugang (Port 23) offen haben. Gelöst ist das Rätsel, wenn die Spieler:in dieses Gerät in der Netzwerkkarte als auffällig markiert. Ein Gerät lässt sich nur nach einem Scan markieren.

#### Scenario: Kamera markiert
- **WHEN** die Spieler:in die Kamera gescannt und als auffällig markiert hat
- **THEN** liegt eine Karte „cam-werkstatt: Port 23 offen“ mit der Quelle „Netzwerkkarte“ auf der Pinnwand, und die Mission geht weiter

#### Scenario: Drucker markiert
- **WHEN** die Spieler:in den gescannten Drucker als auffällig markiert
- **THEN** erklärt das Spiel in einem Satz, dass Port 631 die Tür zum Drucken ist und der Drucker sie braucht, und zählt den Versuch nur für das Hilfe-Angebot

### Requirement: Gäste-Geräte bleiben tabu
Geräte von Gästen SHALL in der Netzwerkkarte mit ihrem Gerätenamen und dem Vermerk „Gast“ sichtbar sein, weil der Router sie auflistet. Anpingen und Scannen eines Gäste-Geräts MUST jederzeit gesperrt sein, mit einer freundlichen Erklärung des Scopes, und MUST NOT als Fehlversuch zählen.

#### Scenario: Gast scannen
- **WHEN** die Spieler:in `scan 10.0.0.101` eingibt
- **THEN** antwortet das Terminal sinngemäß „Handy-von-Mia gehört einem Gast. Gäste-Geräte stehen nicht im Auftrag.“, und es wird nichts gescannt

### Requirement: Die Gäste
Nachdem die Kamera markiert ist, SHALL der Chat eine Wahl anbieten: Raptors Vorschlag, die Gäste-Geräte auch zu scannen, um sie zu warnen. Daneben Herrn Okafor einen Aushang zu Gerätenamen vorschlagen oder nur melden, dass Gäste und Büro im selben Netz hängen. Der Vorschlag zu scannen MUST zu einer erklärenden Antwort führen, ohne ausgeführt zu werden. Keine Wahl darf die Mission beenden oder als Fehlversuch zählen.

#### Scenario: Scannen gewählt
- **WHEN** die Spieler:in Raptors Vorschlag wählt
- **THEN** erklärt Nyx in höchstens zwei Sätzen, dass die Geräte den Gästen gehören und diese nicht zugestimmt haben, und Raptor lenkt mit Bezug auf Kodex-Punkt 1 ein
- **AND** danach stehen nur noch „Aushang vorschlagen“ und „nur melden“ zur Wahl, und die Wahl bleibt im Spielstand vermerkt

#### Scenario: Aushang vorgeschlagen
- **WHEN** die Spieler:in „Aushang vorschlagen“ wählt
- **THEN** geht die Mission weiter, und im Bericht steht die Empfehlung „Aushang für Gäste zu Gerätenamen“ vorbelegt

#### Scenario: Nur melden
- **WHEN** die Spieler:in „nur melden“ wählt
- **THEN** geht die Mission ohne Nachteil weiter, und der Bericht vermerkt „Gäste-Geräte bewusst nicht einzeln aufgeführt“

#### Scenario: Was die Namen verraten
- **WHEN** die Spieler:in (b) oder (c) gewählt hat
- **THEN** sagt Nyx in einem Satz, dass ein Gerätename wie „Handy-von-Mia“ allen im WLAN verrät, wer da ist, und fragt, wie das eigene Gerät heißt

### Requirement: Ursache finden und beheben
Die Spieler:in SHALL herausfinden, dass der im Router eingetragene DNS-Server (10.0.0.53) nicht mehr existiert. Sie SHALL einen funktionierenden DNS-Server mit `nslookup` testen und ihn mit `router dns` eintragen. Der Router MUST nur einen DNS-Server übernehmen, der antwortet. Das Beheben MUST den Hack-Moment im Fenster auslösen, ohne Overlay.

#### Scenario: Zeitüberschreitung
- **WHEN** die Spieler:in `nslookup kiste.example` eingibt
- **THEN** meldet das Terminal, dass der DNS-Server 10.0.0.53 nicht antwortet, und die Netzwerkkarte zeigt ihn gestrichelt als „keine Antwort“

#### Scenario: Funktionierender Server eingetragen
- **WHEN** die Spieler:in `router dns 192.0.2.53` eingibt
- **THEN** erscheint im Terminal ein abschaltbarer Effekt „NAMEN WERDEN ÜBERSETZT“, der Streifen „Weg eines Namens“ in der Karte ist durchgehend verbunden, die Musikbox zeigt „spielt“, und die Seite `kiste.example` ist im Browser erreichbar

#### Scenario: Toter Server eingetragen
- **WHEN** die Spieler:in `router dns 10.0.0.53` eingibt
- **THEN** bleibt die Einstellung unverändert, und das Terminal rät, den Server erst mit `nslookup` zu testen

### Requirement: Nur eine Einstellung ändern
Außer der DNS-Einstellung SHALL die Mission keine Änderung am Router oder an Geräten erlauben. Versuche, andere Router-Einstellungen zu ändern oder Passwörter auszuprobieren, MUST mit Bezug auf den Auftrag beantwortet werden und MUST NOT als Fehlversuch zählen.

#### Scenario: WLAN-Passwort ändern
- **WHEN** die Spieler:in `router passwort` eingibt
- **THEN** antwortet das Terminal sinngemäß „Steht nicht im Auftrag. Erlaubt ist nur die DNS-Einstellung.“, und nichts ändert sich

### Requirement: Bericht an Herrn Okafor
Die Mission SHALL mit einem Bericht enden, in dem die Spieler:in Funde ankreuzt und Empfehlungen wählt. Pflichtfunde sind der fehlende DNS-Server, die Kamera mit offenem Fernzugang und das gemeinsame Netz für Gäste und Büro. Funde und Empfehlungen MUST Ablenker enthalten. Der Bericht MUST NOT Gerätenamen von Gästen enthalten.

#### Scenario: Bericht abschicken
- **WHEN** die Spieler:in die drei Funde meldet und „Kamera abschalten oder sichern“ sowie „eigenes Gäste-WLAN“ empfiehlt
- **THEN** bestätigt Herr Okafor den Bericht, und Nyx ordnet in höchstens drei Sätzen ein

#### Scenario: Kamera selbst abschalten wollen
- **WHEN** die Spieler:in die Empfehlung „Kamera selbst per Fernzugang abschalten“ ankreuzt
- **THEN** erklärt Nyx freundlich, dass man dafür das Werkspasswort ausprobieren müsste, dass das nicht im Auftrag steht und dass Herr Okafor das Abschalten übernimmt; das zählt nicht als Fehlversuch

#### Scenario: Ablenker Drucker
- **WHEN** die Spieler:in „Drucker hat Port 631 offen“ als Fund ankreuzt
- **THEN** sagt Nyx in einem Satz, dass der Drucker diese Tür braucht, und der Versuch zählt für das Hilfe-Angebot

### Requirement: Transfer „Was verrät mein WLAN?“
Nach dem Bericht SHALL ein freiwilliger „Check für dich“ dazu einladen, den Namen des eigenen Geräts nachzusehen und die WLAN-Namen in der Umgebung nur anzusehen, ohne sich zu verbinden. Antworten MUST NOT gespeichert werden.

#### Scenario: Gerätename mit vollem Namen
- **WHEN** die Spieler:in den Check liest
- **THEN** rät der Text, einen Gerätenamen mit vollem Namen gemeinsam mit einer erwachsenen Person zu ändern

#### Scenario: Check überspringen
- **WHEN** die Spieler:in den Check überspringt
- **THEN** geht die Mission ohne Nachteil weiter

### Requirement: Brücke vom Spiel ins echte Netz
Der „Check für dich“ SHALL die Brücke zum Spiel schlagen: Im Spiel gab es einen Auftrag, fremde Netze und Geräte werden nie gescannt, und zuhause entscheidet eine erwachsene Person. Er MUST davon abraten, Scan-Apps zu installieren, und auf den Handbuch-Eintrag „Scannen nur mit Erlaubnis“ verweisen.

#### Scenario: Scan-Apps
- **WHEN** die Spieler:in den Check liest
- **THEN** steht dort, dass man Apps zum Scannen von Netzen nicht installiert, mit Verweis auf das Handbuch

### Requirement: Abschluss in einem Overlay
Die Mission SHALL mit genau einem Overlay enden, das Rangaufstieg, Freigeschaltetes, Export-Code und Pausenangebot zeigt. Innerhalb der Mission MUST NOT zwei Overlays unmittelbar aufeinander folgen.

#### Scenario: Missionsende
- **WHEN** die Spieler:in den Bericht abgeschickt und den Check beendet oder übersprungen hat
- **THEN** zeigt ein einziges Overlay Rang, Freischaltungen, Export-Code und Pausenangebot

### Requirement: root-Challenge Weg zur Webseite
Die Mission SHALL zu Beginn des Bericht-Beats, vor dem Abschicken, eine optionale Challenge anbieten: mit `traceroute` zeigen, über wie viele Stationen ein Paket zur Webseite der Kiste reist. Sie MUST in allen Stilen verfügbar sein und im Stil root hervorgehoben werden. Sie MUST durch eine Eingabe gelöst werden und eine Reaktion von Nyx auslösen. Das Ende der Mission MUST NOT von ihr abhängen.

#### Scenario: Challenge gelöst
- **WHEN** die Spieler:in vor dem Abschicken `traceroute kiste.example` eingibt
- **THEN** zeigt das Terminal vier Stationen, Nyx erkennt die Leistung an, und im Bericht erscheint der Zusatzfund „Weg zur Webseite: 4 Stationen“

#### Scenario: Challenge übersprungen
- **WHEN** die Spieler:in die Challenge nicht angeht
- **THEN** kann sie die Mission vollständig abschließen

### Requirement: Entschärfte Darstellung
Die Mission SHALL die offene Kamera sachlich darstellen: als vergessenes Gerät, ohne Hinweis darauf, dass jemand zugeschaut hat. Das Kamerabild MUST NOT gezeigt werden. Die Mission MUST NOT echte Marken, Anbieter oder Schreckensbilder verwenden, und Gäste MUST NOT beschuldigt oder bewertet werden.

#### Scenario: Einordnung der Kamera
- **WHEN** die Spieler:in die Kamera markiert hat
- **THEN** sagt Nyx, dass es keine Spur gibt, dass jemand zugeschaut hat, und dass man so etwas trotzdem nicht offen lässt

### Requirement: Nur reservierte Adressen und Namen
Alle IP-Adressen der Mission SHALL aus `10.0.0.0/8`, `192.0.2.0/24` oder `198.51.100.0/24` stammen, und alle Namen MUST auf `.example` oder `.test` enden. Gerätenamen ohne Punkt sind lokale Namen im Netz des Treffs.

#### Scenario: Inhaltsprüfung
- **WHEN** der automatische Test alle Adressen und Namen in den Inhalten der Mission prüft
- **THEN** liegt jede Adresse in einem der reservierten Bereiche, und jeder Name mit Punkt endet auf `.example` oder `.test`

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext im Stil admin MUST höchstens 900 Wörter umfassen. Dazu zählen Mails, Chat, Terminal-Ausgaben auf dem Lösungsweg, Handbuch „Ports“, Bericht, Check und Abschluss-Overlay. Jede Nachricht von Nyx, Pixel oder Raptor MUST in admin höchstens drei Sätze haben, in user höchstens zwei.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** liegt die Summe bei höchstens 900 Wörtern

### Requirement: Freundliche Erinnerungen ohne Beschämung
Texte, die auf frühere Wahlen oder Fehlgriffe Bezug nehmen, MUST NOT die Wörter „falsch“, „Fehler“, „schlecht“, „enttäuscht“ oder „hättest“ enthalten. Sie SHALL die gewünschte Haltung nach vorn formulieren.

#### Scenario: Erinnerung an die Abkürzung
- **WHEN** Nyx an Raptors Abkürzung aus Mission 2 erinnert
- **THEN** enthält die Zeile keines der ausgeschlossenen Wörter

### Requirement: Zugang im Erlaubnis-Block
Der Erlaubnis-Block der Auftrags-Mail SHALL zusätzlich erlauben, sich mit dem geteilten Zugang am kiste-pc anzumelden, und MUST sagen, dass die Freigabe mit dem Auftrag endet.

#### Scenario: Erlaubnis lesen
- **WHEN** die Spieler:in die Auftrags-Mail öffnet
- **THEN** nennt der Erlaubnis-Block die Anmeldung am kiste-pc mit dem geteilten Zugang und ihr Ende mit dem Auftrag

### Requirement: Bekannte Anmelde-Texte im Lesebudget
Die aus Mission 2 bekannten Anmelde- und Abmeldezeilen, der Gruß des kiste-pc und der Eintrag im Passwort-Manager SHALL nicht zum Lesebudget zählen, wenn sie dem Muster aus Mission 2 folgen und zusammen höchstens 60 Wörter haben. Neue Sätze dieser Mission zum Anmelden MUST mitgezählt werden.

#### Scenario: Prüfung der Anmelde-Texte
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** haben die nicht gezählten Anmelde-Texte zusammen höchstens 60 Wörter, und Nyx' Satz zum Zugang und der Satz im Erlaubnis-Block sind in der Summe enthalten

### Requirement: Anmelden am kiste-pc
Nach dem Annehmen SHALL ein eigener Beat auf die Anmeldung am kiste-pc warten, bevor die Orientierung im Netz beginnt. Wer aus Mission 2 kommt, bekommt von Nyx höchstens einen Satz dazu. Beim Direkteinstieg MUST Nyx die Anmeldung mit dem geteilten Zugang in höchstens drei Sätzen erklären wie in Mission 2.

#### Scenario: Aus Mission 2
- **WHEN** die Spieler:in nach Mission 2 den Auftrag annimmt
- **THEN** sagt Nyx in einem Satz, dass der Zugang im Passwort-Manager liegt, und nach der Anmeldung beginnt die Orientierung im Netz

#### Scenario: Ping vor der Anmeldung
- **WHEN** die Spieler:in nach dem Annehmen, aber vor der Anmeldung `ping 10.0.0.1` eingibt
- **THEN** antwortet das Terminal, dass sie auf ihrem Laptop ist und sich mit `verbinde kiste-pc` anmeldet, und der Beat bleibt bei der Anmeldung

### Requirement: Abmelden am Ende
Nach Bericht und Check SHALL ein eigener Schritt auf das Abmelden vom kiste-pc warten, bevor das Abschluss-Overlay erscheint. Danach MUST Herr Okafor die Freigabe im Passwort-Manager beenden. Ist die Spieler:in bei Beginn des Schritts schon abgemeldet, gilt er sofort als erledigt.

#### Scenario: Abmelden
- **WHEN** die Spieler:in nach dem Check `trennen` eingibt
- **THEN** erscheint das Abschluss-Overlay, und der Zugang für kiste-pc aus Mission 3 zeigt „Freigabe beendet von Herrn Okafor“
