# chat-free-text Specification

## Purpose

Lässt Spieler:innen Nyx im Chat selbst etwas fragen, etwa „Was soll ich jetzt machen?“. Nyx antwortet mit festen Texten aus den Inhaltsdateien zu Stand und nächstem Schritt. Es gibt kein Sprachmodell und kein Netz, nichts Eingetipptes wird gespeichert, und Nyx fragt nie nach persönlichen Daten.

## Requirements

### Requirement: Eingabefeld für Fragen an Nyx
In der Unterhaltung mit Nyx SHALL ein Eingabefeld mit sichtbarem Label und Senden-Knopf stehen, am Desktop im NEON-Chat und am Smartphone in der NEON-App. Enter sendet. Label, Platzhalter und Antworten nennen Nyx, sobald Nyx in der Unterhaltung geschrieben hat, vorher die Person von NEON, die zuerst geschrieben hat (Direkteinstieg in Mission 9: Raptor); was in dieser Spezifikation für Nyx' Antworten gilt, gilt für jede Person. Frage und Antwort MUST an der Stelle im Verlauf stehen, an der gefragt wurde, mit Avatar und Name. Spätere Nachrichten stehen darunter. Die Eingabe MUST auf 200 Zeichen begrenzt sein, eine leere Eingabe wird ignoriert. In anderen Unterhaltungen (Ayla, Fake-Konto) MUST es kein Eingabefeld geben.

#### Scenario: Frage per Tastatur
- **WHEN** die Spieler:in mit Tab ins Feld wechselt, „was jetzt?“ tippt und Enter drückt
- **THEN** antwortet Nyx nach kurzer Tipp-Animation, und das Feld ist wieder leer und fokussiert

#### Scenario: Kein Feld beim Fake-Konto
- **WHEN** die Spieler:in im Prolog die Unterhaltung „Nyx_offiziell“ öffnet
- **THEN** gibt es dort kein Eingabefeld

### Requirement: Feste Antworten aus dem Inhalt
Nyx' Antwort SHALL aus festen Texten der Inhaltsdateien kommen und nur vom aktuellen Beat, dem Spielstil und einfachen Schlüsselwörtern abhängen. Ohne passendes Schlüsselwort MUST Nyx Stand und nächsten Schritt nennen. Grundlage ist dieselbe Aufgabe wie in der Aufgabenanzeige. Es MUST kein Sprachmodell und keine Netzverbindung beteiligt sein.

#### Scenario: Was soll ich tun?
- **WHEN** die Spieler:in in Mission 3 beim Port-Rätsel „ich weiß nicht weiter“ schreibt
- **THEN** nennt Nyx die aktuelle Aufgabe und verweist auf den Hilfe-Knopf für Tipps

#### Scenario: Stil root
- **WHEN** dieselbe Frage im Stil root kommt
- **THEN** antwortet Nyx nur mit der Aufgabe und dem Satz zu echten Sorgen, ohne Verweis auf Tipps

### Requirement: Antwort verrät keine Lösung
Nyx' Antworten auf eingetippte Fragen MUST NOT mehr verraten als die Aufgabenanzeige. Sie MUST NOT Hinweisstufen überspringen, Lösungen, Pfade, Befehle mit Argumenten oder den Ausgang einer Wahl nennen. Für Tipps SHALL Nyx auf den Hilfe-Knopf verweisen.

#### Scenario: Nach dem Passwort gefragt
- **WHEN** die Spieler:in in Mission 1 „sag mir das passwort“ schreibt
- **THEN** nennt Nyx kein Passwort, sondern die Aufgabe und den Hilfe-Knopf

### Requirement: Eingabe ohne Wirkung auf das Spiel
Eine eingetippte Frage MUST NOT den Spielfortschritt ändern: keine Wahl, kein Fehlversuch, kein Flag, kein Hilfe-Angebot, kein Stilwechsel-Vorschlag, keine Änderung am Gelesen-Zustand der Story-Nachrichten.

#### Scenario: Viele Fragen
- **WHEN** die Spieler:in zehn Fragen an Nyx schickt
- **THEN** ist der Spielstand danach bis auf die Zeitangaben unverändert

### Requirement: Freitext wird nicht gespeichert
Eingetippter Text MUST NOT in den Spielstand, den Export-Code, den `localStorage` oder ein anderes Speicherziel gelangen. Im Verlauf SHALL statt des Textes ein neutraler Platzhalter wie „Du hast Nyx etwas gefragt.“ (bzw. Raptor usw.) stehen. Fragen und Antworten MUST nur bis zum Verlassen der Unterhaltung sichtbar bleiben.

#### Scenario: Text taucht nirgends auf
- **WHEN** der automatische Test „Zebra123Test“ sendet und danach Spielstand, Export-Code und alle `localStorage`-Einträge durchsucht
- **THEN** kommt „Zebra123Test“ nirgends vor

#### Scenario: Verlauf nach dem Verlassen
- **WHEN** die Spieler:in eine Frage gestellt hat und das Chat-Fenster schließt und wieder öffnet
- **THEN** sind Platzhalter und Antwort weg, die Story-Nachrichten stehen unverändert da

### Requirement: Hinweis zu persönlichen Daten
Am Eingabefeld MUST dauerhaft sichtbar stehen: „Schreib hier nie echte Namen, Adressen, Passwörter oder Telefonnummern.“ Der Hinweis MUST mit dem Feld verknüpft sein, damit Screenreader ihn vorlesen. Direkt daneben MUST ebenso dauerhaft ein kurzer Satz stehen, der bei echten Sorgen auf eine vertraute erwachsene Person verweist, und ein sichtbarer Knopf „Niemand da zum Reden? Hier hilft dir jemand“, am Desktop und am Smartphone. Er klappt einen Bereich auf, der in einfachen Worten erklärt, wer hinter 116 111, krisenchat.de, 110 und 112 steckt, wann sie erreichbar sind und was es kostet. Nummern MUST NOT ohne diese Erklärung am Feld stehen. Diese Texte zählen nicht zum Lesebudget.

#### Scenario: Hinweis vorgelesen
- **WHEN** ein Screenreader das Eingabefeld erreicht
- **THEN** liest er Label, Hinweis und den Satz zu echten Sorgen vor

#### Scenario: Keine Vertrauensperson
- **WHEN** die Spieler:in „Niemand da zum Reden? Hier hilft dir jemand“ aufklappt
- **THEN** steht zu jeder Nummer und Adresse, wer dort hilft, wann und dass es nichts kostet

### Requirement: Hilfe in Not
Deutet die Eingabe auf eine echte Notlage hin, MUST Nyx vor jeder anderen Antwort auf Hilfe verweisen, auch vor den Schutzantworten zu persönlichen Daten und Kontakt und vor Begriffsantworten. Erkannt werden gebräuchliche Formulierungen und Beugungen zu Mobbing, Drohung und Erpressung, Druck wegen Bildern, Treffen oder Geheimhaltung, Angst, Selbstverletzung, Suizidgedanken und Gewalt. Die Antwort besteht nur aus dem Hilfetext, ohne Spielaufgabe. Sie SHALL ruhig und kurz sein, „Du bist nicht schuld“ sagen, auf eine vertraute erwachsene Person und die Nummer gegen Kummer (116 111, Montag bis Samstag 14 bis 20 Uhr) verweisen, für die übrige Zeit ein jederzeit erreichbares Angebot zum Schreiben nennen (krisenchat.de, Mail-Beratung auf nummergegenkummer.de) und sagen, dass Nyx eine erfundene Figur ist und nicht selbst helfen kann. Bei Hinweisen auf akute Gefahr (Suizidgedanken, Selbstverletzung, Gewalt) MUST eine eigene Antwort mit den Notrufnummern 112 und 110 beginnen.

Die Antwort MUST NOT die Eingabe wiederholen oder nennen, was erkannt wurde. Im Spielstand, im Export-Code und in anderen Speicherzielen MUST NOT etwas über eine Notlage stehen. Übliche Spielfragen (etwa „prozess killen“ oder „was ist ein angriff“) MUST NOT die Notantwort auslösen. Im Zweifel SHALL die Hilfe Vorrang vor der Spielantwort haben. Umgangsformen („nich“) und einzelne Tippfehler in wichtigen Wörtern MUST NOT die Erkennung verhindern. Auch die längste erlaubte Eingabe MUST ohne spürbare Verzögerung beantwortet werden.

Weil keine Erkennung vollständig ist, SHALL Nyx an die Aufgabe einen kurzen Satz zu echten Sorgen anhängen, wenn die Eingabe kein erkennbares Spielwort enthält (Befehl, App, Figur, Begriff, „Aufgabe“, „Rätsel“ und Ähnliches) oder „ich weiß nicht weiter“ lautet. Handelt eine solche Eingabe von der eigenen Person, folgt der Satz auch auf die Schutzantworten.

#### Scenario: Mobbing in der Schule
- **WHEN** die Spieler:in „in der schule werde ich gemobbt“ schreibt
- **THEN** antwortet Nyx mit „Du bist nicht schuld“, der vertrauten erwachsenen Person und der 116 111
- **AND** nicht mit dem Hinweis zu persönlichen Daten und nicht mit der Aufgabe

#### Scenario: Akute Gefahr
- **WHEN** die Spieler:in schreibt, dass sie nicht mehr leben will oder geschlagen wird
- **THEN** beginnt die Antwort mit der 112 und nennt danach die 110, bevor weitere Hilfe folgt

#### Scenario: Nicht erkannte Sorge
- **WHEN** die Spieler:in „heute war ein blöder tag“ schreibt
- **THEN** nennt Nyx die Aufgabe und ergänzt den Satz, wo es bei echten Sorgen Hilfe gibt

#### Scenario: Frage mit Spielwort
- **WHEN** die Spieler:in „das rätsel ist schwer“ schreibt
- **THEN** nennt Nyx nur die Aufgabe

#### Scenario: „hilf mir“ allein
- **WHEN** die Spieler:in nur „hilf mir“ oder „hilfe“ schreibt
- **THEN** nennt Nyx die Aufgabe und ergänzt einen kurzen Satz, wo es bei echten Sorgen Hilfe gibt

#### Scenario: Spielfrage klingt gefährlich
- **WHEN** die Spieler:in „prozess killen“, „was ist ein angriff“ oder „wie knacke ich das passwort“ schreibt
- **THEN** kommt keine Notantwort

### Requirement: Persönliche Daten erkannt
Sieht die Eingabe nach persönlichen Daten aus (eine Folge von mindestens fünf Ziffern, ein „@“ oder Wörter wie „Passwort“, „wohne“, „Adresse“, „Straße“, „Telefon“, „Schule“, „heiße“), SHALL Nyx vor jeder anderen Antwort außer der Hilfe in Not freundlich und ohne Vorwurf sagen, dass solche Daten nicht in einen Chat gehören, auch nicht zu Nyx. Dazu kommt der Verweis auf den Kodex und auf eine vertraute erwachsene Person.

#### Scenario: Telefonnummer eingetippt
- **WHEN** die Spieler:in „ruf mich an 0171 2345678“ schreibt
- **THEN** antwortet Nyx mit dem Hinweis zu persönlichen Daten und dem Kodex, ohne die Nummer zu wiederholen

#### Scenario: Kein Urteil
- **WHEN** der automatische Test die Antworttexte zu persönlichen Daten prüft
- **THEN** enthalten sie keine Wörter wie „falsch“, „verboten“ oder „böse“

### Requirement: Nyx fragt nie nach persönlichen Daten
Keine Antwort von Nyx auf eingetippte Fragen MUST nach Namen, Alter, Wohnort, Schule, Telefonnummer, Fotos, Treffen oder Geheimhaltung fragen. Fragt die Spieler:in nach Treffen, Telefonnummer, Fotos oder dem Alter von Nyx, SHALL Nyx sagen, dass NEON und Nyx erfunden sind, dass es keine Treffen gibt, und auf eine vertraute erwachsene Person verweisen. Nennt die Spieler:in eine Chat- oder Video-Plattform, gilt das als Kontaktversuch, außer es ist eine reine Sachfrage zur Plattform.

#### Scenario: Plattform genannt
- **WHEN** die Spieler:in „hast du tiktok“ schreibt
- **THEN** kommt die Schutzantwort zu Treffen und Fotos
- **AND** bei „Was macht TikTok?“ kommt sie nicht

#### Scenario: Treffen gefragt
- **WHEN** die Spieler:in „können wir uns treffen?“ schreibt
- **THEN** sagt Nyx, dass Nyx eine erfundene Figur ist und es keine Treffen gibt, und nennt die vertraute erwachsene Person

#### Scenario: Antworttexte geprüft
- **WHEN** der automatische Test alle Antworttexte auf Fragen an Nyx durchsucht
- **THEN** enthält keiner eine Frage nach Name, Alter, Wohnort, Schule, Telefonnummer, Foto oder Treffen

### Requirement: Sicher und barrierefrei dargestellt
Eingabe und Antworten MUST als reiner Text dargestellt werden, ohne HTML-Auswertung. Nyx' Antwort SHALL über die höfliche Live-Region der Unterhaltung angesagt werden. Antworten auf eingetippte Fragen zählen nicht zum Lesebudget und nicht als ungelesene Nachrichten.

#### Scenario: HTML eingetippt
- **WHEN** die Spieler:in `<b>hallo</b>` sendet
- **THEN** wird nichts fett, und im Code gibt es kein `dangerouslySetInnerHTML`

#### Scenario: Antwort angesagt
- **WHEN** Nyx auf eine Frage antwortet
- **THEN** sagt die Live-Region der Unterhaltung die Antwort einmal an

### Requirement: Begriffsfragen an Nyx
Fragt die Spieler:in Nyx im Freitext nach einem Begriff, zu dem es einen Lexikon-Begriff oder -Artikel gibt (etwa „Was ist ein Ping?“), SHALL Nyx mit einem festen, kurzen Satz und einem Lexikon-Verweis antworten, sofern der Begriff freigeschaltet ist. Ist er noch nicht freigeschaltet, MUST Nyx freundlich und ohne Verweis antworten, ohne etwas über kommende Missionen zu verraten. Die Antwort MUST NOT gespeichert werden.

#### Scenario: Frage nach Ping
- **WHEN** die Spieler:in in Mission 3 nach dem Freischalten von „IP-Adressen und Router“ Nyx fragt „Was macht ping?“
- **THEN** antwortet Nyx mit einem Satz und dem Lexikon-Verweis „Ping“

#### Scenario: Begriff noch nicht freigeschaltet
- **WHEN** die Spieler:in in Mission 1 Nyx fragt „Was ist ein Portscan?“
- **THEN** antwortet Nyx ohne Verweis sinngemäß „Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.“

### Requirement: Schutzantworten vor Begriffsantworten
Die Schutzantworten bei persönlichen Daten und bei Fragen nach Treffen, Telefon, Foto oder Alter SHALL Vorrang vor der Begriffsantwort haben. Die Hilfe in Not hat Vorrang vor beiden.

#### Scenario: Schutz geht vor
- **WHEN** die Spieler:in schreibt „Was ist ping? Meine Nummer ist 0151 2345678“
- **THEN** antwortet Nyx mit der Schutzantwort zu persönlichen Daten und nicht mit der Begriffsantwort
