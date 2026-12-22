# Proposal

## Why

Gruppenchats gehören zum Alltag der Zielgruppe, und Mobbing darin ist häufig. Das Spiel sagt dazu bisher nichts. Mission 7 „Der Gruppenchat“ (Entscheidung B2) zeigt, woran man Mobbing erkennt und was zuschauende Kinder sicher tun können. Mit dabei ist eine erwachsene Figur, die verlässlich handelt. Die Informatik ist echt: Mustererkennung statt Wortfilter und ein Meldeweg, der die meldende Person verrät und repariert wird.

## What Changes

- **Mission 7 „Der Gruppenchat“:** rund 30 Minuten, 8 Beats und ein wartender Auftrag in der Mappe, 949 Wörter Pflichttext im Stil admin. Frau Petrovic (Schulsozialarbeit) lässt NEON eine Meldestelle mit nachgestellten Gruppen testen. Das Kind steht immer außerhalb des Falls und berät eine zuschauende Figur.
- **Neue App „Übungsraum“:** die einzige neue App für Mission 7 und 8. Sie zeigt nur markierte, erfundene Verläufe und die Test-Meldestelle. Es gibt kein Textfeld und keine Verbindung nach außen.
- **Hack-Moment:** Eine Testmeldung zeigt, dass die Gruppe erfährt, wer gemeldet hat. Lücke finden, schließen, nachtesten.
- **Anderes Ende (S9):** kein Ankreuzbericht. Das Kind stellt den Text zusammen, den Hilfesuchende zuerst lesen. Danach berichtet Frau Petrovic, was sie tut. Es wird besser, aber nicht perfekt.
- **Schutz:** Vorwarnung, Ausstieg, Lesen, Überspringen mit Schutzkarte und „Hilfe für dich“ kommen aus `prepare-social-missionen`. Diese Mission liefert die Inhalte dazu. Dazu gehört, dass nichts gezählt und keine Hilfe von selbst angeboten wird.
- **Datensparsam:** Was ein Kind anklickt, bleibt im offenen Tab. Dauerhafter Spielstand und Export-Code enthalten es nie. Mission 7 braucht **kein eigenes Spielstandfeld**.
- **Handbuch** „Mobbing in Gruppen“, **Lexikon** „Cybermobbing“, **Elternseite** mit Inhalt, Begleitempfehlung, Umgang mit Beweisen und Hinweisen für Lehrkräfte.
- **Regel im Handbuch geändert:** „Nachschlagen wird gebraucht“ gilt nicht für die Schutz-Missionen 7 und 8. Wichtiges steht dort im Pflichtweg.
- **Freigabe (B4):** `fachstelle.md` enthält alle Kindertexte. Internes Review vor der Veröffentlichung, Prüfung durch eine Fachstelle und Rückmeldungen über GitHub im Anschluss (B8).

## Capabilities

### New Capabilities
- `missions/gruppenchat`: Ablauf, Haltung, Schutz und Freigabe von Mission 7
- `practice-room`: App „Übungsraum“ für nachgestellte Verläufe und die Test-Meldestelle

### Modified Capabilities
- `handbook`: Eintrag „Mobbing in Gruppen“, Ausnahme bei „Nachschlagen wird gebraucht“
- `encyclopedia`: Artikel „Cybermobbing“
- `fake-desktop`: App „Übungsraum“
- `mission-select`: Mission 7 in der Auswahl, ohne Rückbezüge

## Impact

- **Voraussetzung:** `prepare-social-missionen` ist umgesetzt. Annahmen: design.md, D2.
- **Code:** neue Dateien für Inhalte, Logik und App des Übungsraums. Ergänzt werden Typen, Story, Texte, Mails, Missionen, Handbuch, Lexikon, Elternseite, Desktop, Symbole und Styles.
- **Nicht enthalten:** echte Meldewege oder Konten, eigene Texte der Kinder, Bilder, eine Rolle als betroffene oder mobbende Person, Täter-Suche, root-Challenge, Rang, Video.
- **Risiken:** Ein falscher Ton kann betroffene Kinder verletzen. Dagegen stehen die Prüfung durch die Fachstelle und kein Test mit Kindern vor deren Votum.
