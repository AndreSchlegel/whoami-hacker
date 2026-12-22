# Prüfbericht: Vorarbeit und Missionen 5 bis 8

Nur gelesen, nichts geändert. Rechts- und Hilfeangaben am 22.12.2026 nachgeprüft (Abschnitt C).

**[B]** = belegt durch Datei, Code oder Quelle. **[E]** = meine Einschätzung.

Kürzel: V = `prepare-social-missionen`, M5 bis M8 = die Missions-Changes, FS = `fachstelle.md`.

**Gesamturteil**
- Vor dem Versand von M7 und M8 an eine Fachstelle sollten U1 bis U11 eingearbeitet sein.
- Bei V sind U1 und U2 vor Baubeginn zu klären.
- Bei M6 ist U12 vor Baubeginn zu klären.
- Bei M5 gibt es keinen Muss-Befund.

---

## A. MUSS-Liste aus didaktik.md: nur verletzt oder unklar

| MUSS | Stand | Grund | Befund |
|---|---|---|---|
| 12 | unklar | M5-Karten haben neugierig machende Titel („Unser Kater klaut schon wieder Socken!“) statt nur Thema, Länge, Symbol | K1 |
| 23 | unklar | M7-Abschluss spricht die drei Lagen als Fragen an, die Spec verlangt „ohne Frage“ | S6 |
| 25 | **verletzt** | „Treffen“ und „Kamera“ fehlen im Pflichtweg von M8 | U4 |
| 38 | unklar | M7-Handbuch nennt Sichern vor Zeigen. Bei Mobbing fachlich vertretbar, aber „in allen Texten“ ist anders festgelegt | S7 |
| 39 | **teilweise verletzt** | Der Kindertext sagt nicht, dass auch Eltern, Schule und Beratung nichts zugeschickt bekommen | U5 |
| 42 | unklar | Die Vorwarnung zu M8 verschweigt, dass es um sexuelle Ausnutzung geht | U3 |
| 46 | **verletzt** | 116 111 steht an mehreren Stellen ohne Zeiten, auch im Pflichtweg von M8 | U8 |
| 48 | **verletzt** | Direktstart, Abbruch und Terminal-Suche bleiben erkennbar | U1, U2 |
| 49 | offen | Auf Commit e34a68e umgesetzt, im geprüften Branch nicht enthalten. Muss vor M7 gemergt sein | – |
| 52 | **verletzt (M7)** | „Das liegt nicht an dir“ fehlt im Pflichtweg von M7 | U9 |
| 53 | teilweise | Weg ohne Eltern steht nur im freiwilligen Handbuch, ohne Zeiten und ohne Hilfe-Telefon | U7, U8 |
| 56 | unklar (M7) | Die Elternseite zu M7 nennt weder Hilfe-Telefon noch Fachberatungsstelle | S16 |
| 60 | geplant | `config.yaml` und `KONZEPT.md` nennen Whistleblower:innen noch, Änderung steht in V D12 | – |

Bei den übrigen MUSS-Punkten habe ich keine Verletzung gefunden.

---

## B. Befunde

### MUSS

**U1. Der Direktstart verrät die Mission dauerhaft** [B]
- **Stelle:** V design D7: Jede Kennung beginnt „mit der Missions-ID (`m7.`, `m7-`)“, `leaveMission` entfernt danach.
- **Problem:** Startprofile enthalten laut `src/engine/types.ts:713` immer `start.direct:<id>`. Dieses Flag beginnt nicht mit `m8`, bleibt also nach der Präfix-Regel stehen. Im Export-Code stünde dauerhaft `start.direct:m8`. Der geplante Vergleichstest wird trotzdem grün, weil alle drei Wege dasselbe Flag tragen.
- **Neuer Wortlaut (D7, Punkt 1):** „… entfernt auch `start.direct:<id>`. Heikle Missionen setzen nur `start.direct`.“
- **Test:** „Der dekodierte Export-Code enthält nach der Mission außer `mission.closed:<id>` und den Handbuch-Einträgen keine Zeichenfolge `m7` oder `m8`.“

**U2. „Keine Spur“ trägt nicht so weit, wie die Texte versprechen** [B zu den Fakten, E zur Bewertung]
1. **Abbruch bleibt sichtbar.** Gespeichert wird der Beat. Wer in `m8-hilfe` aufhört und nicht wiederkommt, hinterlässt genau das. V D7 räumt es ein („höchstens, in welcher Szene jemand ist“). Die Spec `save-system` sagt aber, der Stand enthalte nicht, ob eine Mission „abgebrochen“ wurde.
2. **Das Mappenblatt ist nicht allgemein.** M8 design D8: „nennt deshalb nur einen allgemeinen Satz“. FS M8: „Darunter steht noch einmal die Schutzkarte“, also „… ein Bild geschickt hast“. Das widerspricht sich.
3. **Terminal-Suche.** `lexikon <wort>` wird mit Suchwort im lokalen Terminal-Verlauf gespeichert. `leaveMission` leert ihn nur am Missionsende. Der Export-Code enthält das Terminal nicht.
4. **Sicherungskopie.** Nicht lesbare Stände liegen unter `whoami-hacker.save:backup`. `clearLocal` löscht diesen Schlüssel nicht. „Spielstand löschen“ lässt ihn also stehen.
5. **Browserverlauf.** Das Panel nennt Webadressen. Wer sie öffnet, hinterlässt Einträge. „Das Spiel speichert nicht, dass du hier warst“ kann als „niemand merkt es“ gelesen werden.

**Vorschlag:**
- In heiklen Missionen nur `<id>-tor` dauerhaft speichern. Die Szene kommt in `sessionStorage`: Sie übersteht das Neuladen und endet mit dem Tab.
- Pausentext: „Pause. Solange dieser Tab offen ist, geht es hier weiter. Danach beginnt der Auftrag von vorn.“
- Mappenblatt ohne Schutzkarte. Diese steht hinter „Noch einmal lesen“.
- `clearLocal` löscht auch die Sicherung. Suchwörter von `lexikon` und `man` werden nicht gespeichert.
- Panel, letzter Satz: „Das Spiel speichert nicht, dass du hier warst. Dein Browser merkt sich aber Webseiten, die du öffnest. Nimm im Zweifel ein anderes Gerät.“
- Elternseite: „… Mitten in einer Mission merkt sich das Spiel nur, dass der Auftrag offen ist.“

Zum Fortschritt passt das. Mission 7 ist mit 30 Minuten der teurere Fall, weil sie nach dem Schließen des Tabs von vorn beginnt.

**U3. Die Vorwarnung zu M8 ist nicht ehrlich genug** [B Text, E Wirkung]
- **Stelle:** FS M8 `warn.m8`: „… um Menschen, die im Netz das Vertrauen von Kindern ausnutzen.“
- **Problem:** Das Wort „sexuell“ kommt erst in Szene 2. Ein betroffenes Kind trifft dort unvorbereitet auf sein Thema, obwohl die Vorwarnung genau das verhindern soll.
- **Neu:** „In diesem Auftrag geht es um Menschen, die im Netz das Vertrauen von Kindern ausnutzen, auch sexuell. Davon wird nichts gezeigt oder beschrieben. Alle Figuren und Nachrichten sind erfunden. …“
- Dazu „Wenn du magst, spiel zusammen mit …“ wie in M7, statt „Am besten spielst du zusammen“. Wer niemanden hat, macht es sonst schon falsch.

**U4. Warnzeichen „Treffen“ und „Kamera“ fehlen im Pflichtweg** [B]
- **Stelle:** FS M8 `zettel.bilder`: „Wolke77 wollte Fotos, die Levin nicht schicken wollte. Du darfst immer Nein sagen, auch nach einem Ja.“ „Treffen“ steht nur in freiwilligen Texten.
- **Zweites Problem [E]:** „Du darfst immer Nein sagen“ kann bei einem Kind, das nicht Nein sagen konnte, als Vorwurf ankommen.
- **Neu (Zettelname „Bilder oder Treffen“):** „Wolke77 wollte Fotos, die Kamera an und ein Treffen. Levin wollte das nicht. Du darfst immer Nein sagen, auch nach einem Ja. Und wenn du es nicht sagen konntest: Du bist nicht schuld.“

**U5. Bilderregel: unvollständig, und ein Satz entlastet auch Weiterleitende** [B Text und Quelle, E Wirkung]
- **Stelle:** `room.ausnahme` und `room.ausnahme.m8`: „… schick nichts weiter, auch nicht als Beweis …“ und „Wenn du so ein Bild bekommen oder geschickt hast, … Du bist nicht schuld“.
- **Problem 1:** „Nicht herumzeigen“ fehlt. Das Factsheet von eco, FSM und jugendschutz.net nennt es ausdrücklich, ebenso die sichere Spielregel in fakten.md 4.4.
- **Problem 2:** „geschickt hast“ meint auch, wer das Nacktbild eines anderen Kindes weiterleitet. Im Mobbing-Kontext spricht der Satz diese Person frei.
- **Problem 3:** „intime Bilder“ ist für 10-Jährige nicht erklärt.
- **Neu:**

> Ausnahme: Bilder, auf denen jemand nackt oder fast nackt ist. Mach davon keinen Screenshot. Speichere nichts, zeig es nicht herum und schick es niemandem, auch nicht deinen Eltern, der Schule oder einer Beratung. Lass das Gerät, wie es ist. Hol sofort eine erwachsene Person dazu, der du vertraust. Erzähl ihr, was passiert ist. Fragt dann zusammen die Polizei.
> Hast du so ein Bild bekommen oder eins **von dir** geschickt? Du bist nicht schuld und musst nichts allein aufräumen.
> Hast du ein Bild von jemand anderem weitergeschickt? Hör damit auf und hol dir auch Hilfe.

- Gleich anpassen: beide Handbuch-Einträge, beide Lexikon-Artikel, `fake-kontakte.realLife.5`. In `schutzkarte.m8` und `weg.schuld` „ein Bild **von dir** geschickt“.

**U6. Die Definition von Mobbing schließt Betroffene aus** [B]
- **Stellen:** `schutzkarte.m7`: „Sind viele immer wieder gegen eine Person, ist das Mobbing.“ Ebenso Handbuch („mehrere“) und Lexikon („mehrere immer wieder gegen eine Person“). Dazu Handbuch: „Beim Spaß lachen alle. Beim Streit können sich beide wehren.“
- **Problem 1:** Mobbing kann von einer einzelnen Person ausgehen. Die bpb nennt „einem bis mehreren Tätern“. Klexikon beschreibt dagegen eine Gruppe, die Quellen sind also nicht einheitlich. Ein Kind, das von einer Person gequält wird, liest: „Bei mir ist es keins.“
- **Problem 2 [E]:** Viele Betroffene lachen mit oder wehren sich. Beide Merkmale sortieren sie aus.
- **Schutzkarte neu (56 Wörter):** „Ist jemand immer wieder gemein zu dir, und du kommst allein schwer heraus? Das kann Mobbing sein, auch bei nur einer Person. Du bist nie schuld. Zeig es einer erwachsenen Person, der du vertraust. Hilft sie nicht, sag es der nächsten. Kostenlos und anonym: 116 111, Montag bis Samstag 14 bis 20 Uhr. Bei Gefahr: 110.“
- **Handbuch neu:** „Spaß ist es nur, wenn es sich für alle gut anfühlt. Manche lachen mit, obwohl es wehtut. Beim Streit sind beide etwa gleich stark. Beim Mobbing ist eine Person oder eine Gruppe immer wieder gegen jemanden, und die Person kommt allein schwer heraus, auch wenn sie sich wehrt. Du bist unsicher? Hol trotzdem Hilfe.“
- **`gruppe.klasse.mobbing` ergänzen:** „Auch eine einzelne Person kann mobben.“

**U7. Hilfe-Telefon verschwindet genau dann, wenn es gebraucht wird** [B]
- **Stelle:** M8 `personal-help`: Der Eintrag „MUST NOT nach dem Ende der Mission oder in anderen Missionen erscheinen“.
- **Problem:** Wer überspringt oder später Mut fasst, findet die Nummer nicht. Sie fehlt auch auf Schutzkarte und Handbuch von M8. Das Ziel, keine Spur zu hinterlassen, erreicht man besser, wenn sie **immer** dasteht.
- **Außerdem:** Das Panel hat mit diesem Eintrag 155 Wörter (gezählt), das Limit ist 150.
- **Neu:** „Das Hilfe-Telefon Sexueller Missbrauch SHALL ab der Freigabe von Mission 8 immer im Panel stehen, unabhängig vom Spielstand.“ Limit auf 190 anheben, nichts kürzen.
- **Eintrag:** „Hilfe-Telefon Sexueller Missbrauch: 0800 22 55 530, Montag, Mittwoch, Freitag 9 bis 14 Uhr, Dienstag und Donnerstag 15 bis 20 Uhr. Nicht an Feiertagen, am 24. und 31. Dezember.“ Die beiden Dezembertage fehlen heute im Panel und auf der Elternseite.

**U8. 116 111 ohne Zeiten** [B]
- **Stellen:** M8 `weg.2` und `weg.2.telefon`, `handbuch.vertrauen.zuhause`, `lexikon.cybergrooming.realLife`; M7 `lexikon.cybermobbing.realLife`.
- **Problem:** Die Nummer ist nachts und sonntags nicht besetzt. In `weg.2` ist sie eine von drei Lösungen, die „immer helfen“.
- **`weg.2.telefon` neu:** „Montag bis Samstag von 14 bis 20 Uhr hört dort jemand zu, kostenlos und anonym. Zusammen überlegen sie, wer in der Nähe helfen kann. Am nächsten Tag geht Levin mit seiner Tante den dritten Schritt.“
- Der letzte Satz behebt eine Lücke: Schritt 3 sagt „Sie machen Screenshots“, mit einem anonymen Telefon geht das nicht.
- **An allen anderen Stellen:** „116 111, Montag bis Samstag 14 bis 20 Uhr. Sonst: krisenchat.de, rund um die Uhr.“

**U9. In beiden Missionen versagt die erste erwachsene Person** [B Text, E Wirkung]
- **Stellen:** M7 `sam.zeigen`: „Zuerst fragt Sam eine Lehrkraft. Die hat keine Zeit.“ M8 `weg.2`: „Der Trainer winkt ab.“
- **Problem:** Einmal ist das ehrlich. Zweimal ergibt es das Muster „Der erste Versuch klappt nie“. Getroffen werden Lehrkraft und Trainer, die das Spiel sonst als Vertrauenspersonen nennt. In M7 fehlt außerdem jeder entlastende Satz.
- **M7 neu:** „Das ist kein Petzen. Sam geht zu einer Lehrkraft. Sie sagt: ‚Danke, dass du kommst. Wir gehen zusammen zu Frau Petrovic.‘ Manchmal hört jemand nicht zu. Das liegt dann nicht an dir. Sag es der nächsten Person, bis dir jemand hilft.“
- M8 behält den Trainer. Das Scenario „Erste Person hilft nicht“ in der Spec von M7 entsprechend ändern.

**U10. Geheimnis eines Freundes: Es fehlt, wem man es sagt** [B Text, E]
- **Stelle:** M8 `geheimnis.freund`: „Weitersagen ist hier kein Verrat, sondern Hilfe.“
- **Problem:** Ohne Adressat:in deckt der Satz auch das Herumerzählen in der Klasse.
- **Neu:** „Erzähl es einer erwachsenen Person, der du vertraust, nicht der Klasse. Das ist kein Verrat, sondern Hilfe.“
- **`room.m8.regel`:** „… darfst du immer einer erwachsenen Person sagen, der du vertraust.“ Schutzkarte und Mappenblatt gleich.

**U11. „Nur das Wichtigste lesen“ zeigt nicht das Wichtigste** [B]
- **Stelle:** FS M7 und M8: „Nur das Wichtigste lesen“ und „Überspringen“ zeigen dieselbe Schutzkarte. V D6 erlaubt 150 Wörter.
- **Problem:** Zwei Knöpfe, ein Ergebnis. In M8 fehlen diesen Kindern Warnzeichen, Bilderregel und Hilfe-Telefon.
- **Neuer Text `essentials.m8`:**

> Manche Menschen sind im Netz lange nett, um Kinder auszunutzen, auch sexuell. Achte auf: Geheimnisse, Geschenke, Druck, einen anderen Kanal, Wunsch nach Bildern oder einem Treffen. Ein komisches Gefühl reicht.
> 1. Nicht mehr antworten. Blockieren ist nie falsch. 2. Einer erwachsenen Person zeigen. 3. Gemeinsam Texte sichern und melden. Bei Nacktbildern: kein Screenshot, nichts speichern, nicht herumzeigen, nichts weiterschicken. Fragt zusammen die Polizei.
> Du bist nie schuld, auch nicht, wenn du geantwortet oder ein Bild von dir geschickt hast. Hört jemand nicht zu, sag es der nächsten Person. 116 111, Montag bis Samstag 14 bis 20 Uhr. krisenchat.de, rund um die Uhr. Bei Gefahr: 110.

- M7 braucht einen eigenen Text nach demselben Muster.

**U12. Mission 6 verharmlost an der entscheidenden Stelle** [B Text und Recht, E Gewichtung]
- **Stellen:** M6 D6: „… ohne dass jemand böse sein muss“. D9: „Jeder Weg ist gut, jeder hat einen Haken.“ D10 user: „Alle drei Wege sind gut.“
- **Problem:** Eine Stundenplan-App für Schulkinder schickt deren Ort an eine Werbefirma und lädt 84 Kontakte hoch. Dass das bei Kindern rechtlich heikel ist, sagt niemand, auch nicht der Datenschutzbeauftragte. Danach gilt die Empfehlung dieser App an die ganze Schule als gleich „gut“, jedes Kind soll selbst umstellen. Das unterläuft den Auftrag, nicht nur „ein bisschen“ zu beleuchten.
- **Rechtslage:** Beruht die Verarbeitung auf Einwilligung, müssen unter 16 die Eltern zustimmen (Art. 8 DSGVO; dass Deutschland nicht abgesenkt hat, steht in fakten.md nur als [S]). Art. 28 Abs. 2 DSA verbietet Profilwerbung an erkennbar Minderjährige, gilt aber nur für Online-Plattformen. Ob Planino eine wäre, ist offen, also nicht behaupten.
- **Neu, Herr Nowak, nach dem Geldweg (Pflicht):** „Für Kinder gelten strengere Regeln. Unter 16 müssen meist die Eltern Ja sagen, bevor eine App so etwas darf. Hier hat niemand gefragt. Das ist nicht in Ordnung, und das schreibe ich Planino.“
- **`nyx.m6.empfehlung` neu:** „… Dann wähl, was sie empfiehlt. Alle drei Wege gehen, jeder hat einen Haken.“
- **Haken bei Planino neu:** „Wer nichts umstellt, gibt weiter Ort und Kontakte ab.“
- **`demir.m6.folge.planino` ergänzen:** „Ort und Kontakte sind jetzt von Anfang an aus.“

### SOLL

**Mission 7**

- **S1. Zu schnelle Lösung** [E]. `reply-meldestelle`: „Nach zwei Wochen … die Sprüche haben aufgehört, und Robin geht mit Sam ins Kino.“ Neu: „Nach einigen Wochen ist nicht alles gut. Die Sprüche sind seltener geworden, und ich frage weiter nach. Robin war mit Sam im Kino.“ Auch Eltern und Klasse kommen nicht vor: „Mit Robins Einverständnis habe ich auch die Eltern dazugeholt.“
- **S2. Mobbing nach drei Tagen** [B]. Der Verlauf „Klasse 7b“ geht von Montag bis Mittwoch. Die bpb nennt Wochen oder Monate. Neu: „1. Woche“, „2. Woche“, „4. Woche“.
- **S3. „Robin kommt allein nicht heraus“** wirkt hoffnungslos [E]. Neu: „… kommt allein schwer heraus. Mit Hilfe geht es.“
- **S4. Versteckter Vorwurf** [E].
  - `sam.warten`: „Für Robin sieht Schweigen aber wie Zustimmung aus.“ Neu: „Verständlich, viele haben Angst, die Nächsten zu sein. Robin kann aber nicht sehen, dass Sam es schlimm findet. Leise helfen geht auch, auch später noch.“ Lexikon „sieht das aus, als wären alle dagegen“ gleich entschärfen.
  - `sam.robin`: „Nur allein bleiben soll Robin damit nicht“ klingt nach einer Pflicht für Robin. Neu: „Und Robin muss damit nicht allein bleiben.“
- **S5. Falsche Sicherheit bei der Lücke** [E]. Nach „LÜCKE GESCHLOSSEN“ fehlt, dass die Gruppe es erraten kann. `nyx.m7.leck.ok` ergänzen: „Manchmal ahnen andere trotzdem etwas. Sag das dann gleich der Person, die dir hilft.“
- **S6. Abschluss für alle drei Lagen** [B Widerspruch, E Wirkung].
  - Die Spec verlangt „ohne Frage, welche zutrifft“, `end.m7.lagen` fragt dreimal. Neu: „Wenn dir so etwas passiert: …“, „Wenn du mitgemacht hast: …“, „Wenn du zugeschaut hast: …“.
  - Für Kinder, die gemobbt haben, fehlt ein Satz, der die Tat klar benennt, ohne die Person abzuwerten. Neu: „Wenn du mitgemacht hast: Das war nicht okay, und du kannst heute aufhören. Hol dir eine erwachsene Person dazu. Überlegt zusammen, wie du dich entschuldigst. Die andere Person muss nicht antworten.“
  - „Lösch nichts heimlich“ kollidiert bei Nacktbildern mit der Ausnahme. Ergänzen: „Geht es um Nacktbilder, fragt zuerst die Polizei.“
- **S7. Peinliche, nicht intime Bilder** [B]. M7 rät nur zu „Screenshots vom Text“. Was bei einem peinlichen Foto gilt, bleibt offen, obwohl das im Mobbing häufig ist. fakten.md 4.4 erlaubt das Sichern gemeiner, nicht sexueller Bilder. Ergänzen: „Peinliche Fotos ohne Nacktheit: nicht weiterschicken, einer erwachsenen Person zeigen und zusammen sichern.“
- **S8. Protokoll und Schalter passen nicht zusammen** [B]. Vier Schalter sind an, „Vertretung“ fehlt aber in beiden Protokollen. `room.m7.zeile.kopf` sagt „das liest nur Frau Petrovic“. Neu: Zeile „an Vertretung: zugestellt“ und „das lesen nur Frau Petrovic und ihre Vertretung“.
- **S9. Unprüfbares Versprechen** [E]. „Wir melden uns am selben Schultag.“ gilt als Satz, „der stimmt“. Neu: „Du erfährst, wann wir uns melden.“

**Mission 8**

- **S10. Reihenfolge der Namen ergibt den Ablauf** [B Text, E Wirkung]. Design D3 verspricht „keine Reihenfolge“. `room.m8.namen` lautet Schmeicheln, Geschenk, Anderer Kanal, Geheimnis, Druck, Bilder. Das ist die Reihenfolge aus MUSS 25 und liest sich wie Stufen, ebenso in Handbuch und Lexikon. Neu: alphabetisch oder überall mit „Geheimnis“ beginnen.
- **S11. Zu glattes Ende** [E]. „Er kennt drei Menschen, denen er alles sagen kann. Und am Samstag gewinnt er beim Kickern.“ Ein Kind, dem es nach der Hilfe noch schlecht geht, findet sich nicht wieder. Neu: „Und Levin? Manchmal denkt er noch daran. Dann redet er mit jemandem, dem er vertraut. Er spielt wieder, mit Leuten, die er sich aussucht. Und am Samstag ist Kickern.“
- **S12. `weg.3` übergeht die Mitsprache** [E]. „Dann melden sie das Konto in der App und bei der Polizei.“ Neu: „Levin entscheidet mit, wie es weitergeht. Sie melden das Konto in der App, gehen zur Polizei und blockieren.“ Elternseite: vor einer Anzeige eine Fachberatungsstelle fragen.
- **S13. `zettel.geschenk`: „Ein Geschenk ist keine Schuld.“** ist doppeldeutig. Neu: „Für ein Geschenk musst du nichts tun und nichts zurückgeben.“
- **S14. Prolog-Korrektur** [E]. `reallife.2` „Auch wer lange nett ist, kann dich ausnutzen wollen“ steht ohne Gegengewicht, das liefert erst M8. Ergänzen: „Nett sein ist kein Warnzeichen. Geheimhaltung schon.“

**Hilfe-Panel und Schutzrahmen (V)**

- **S15. „Reden ohne Namen“ für alle drei Angebote** ist nicht belegt [B]. Anonym ist die Nummer gegen Kummer. juuuport schreibt „vertraulich“. krisenchat stellt die Frage nach Anonymität, eine Antwort konnte ich dort nicht lesen; laut Suchauszug aus einem BAGW-Vortrag wird pseudonymisiert. Neu: „**Kostenlos mit jemandem reden oder schreiben:**“, und „anonym“ nur bei der Nummer gegen Kummer. Dazu: „Für den Chat dort meldest du dich mit einem erfundenen Namen an.“
- **S16. Panel und Elternseite** [E].
  - „Du kannst auch ohne deine Eltern dort anrufen.“ ins Panel aufnehmen.
  - Elternseite M7 um Hilfe-Telefon und Fachberatungsstelle ergänzen.
  - Knopf „Hilfe für dich“ auch auf dem Startbildschirm.
- **S17. Notausstieg** [E]. Festlegen, dass Alt+Q auch bei offenem Hilfe-Panel und in der Vorwarnung wirkt. Der neutrale Bildschirm sollte wie der normale Start aussehen: „Auftrag überspringen“ fällt einer mitlesenden Person auf.

**Mission 5 und 6**

- **S18. Übertrag auf eigene Apps und Daten zu schwach** [B]. M5 zeigt zwei Fragen nur im Abschluss, M6 vier nur im freiwilligen Handbuch. Laut Elternseite gibt es nach M2 bis M4 einen freiwilligen Schritt am eigenen Gerät. In M5 und M6 fehlt er, obwohl er hier am besten passt. Neu nach M6, ohne Eingabe und ohne Speicherung:

> Nimm dein Handy, wenn du magst. Such dir eine App aus. 1. Darf sie deinen Standort sehen? Braucht sie das? 2. Darf sie deine Kontakte lesen? Dann gehen auch Daten von anderen raus. 3. Schickt sie Nachrichten, die nicht von Menschen kommen? 4. Findest du „melden“ und „Konto löschen“?

- **S19. Einwilligungsfenster und Dark Patterns fehlen ganz** [B]. didaktik.md nennt beides als Lernziel von M6. Im Handbuch „Vier Fragen“ ergänzen: „Fenster mit ‚Alle akzeptieren‘: Der bunte Knopf ist oft der, den die Firma will. Such ‚Ablehnen‘ oder ‚Einstellungen‘. Das ist erlaubt.“
- **S20. Falsche Sicherheit beim Hack-Moment** [E]. `nyx.m6.weg`: „Ab jetzt bleibt alles auf dem Handy, was Planino nicht braucht.“ Was Planino vom eigenen Server weitergibt, zeigt der Mitschnitt nicht. Neu: „Vom Handy geht jetzt nichts mehr an Glanzwerbung. Was Planino selbst weitergibt, sehen wir hier nicht. Danach darf man fragen.“ Außerdem fehlt „vereinfacht“: Echte Mitschnitte sind meist verschlüsselt.
- **S21. Löschung als Gewissheit** [B]. D10 user: „Was schon weg ist, kann man löschen lassen.“ Es gibt Ausnahmen (fakten.md 3.4). Neu: „Du darfst verlangen, dass es gelöscht wird. Am besten zusammen mit einer erwachsenen Person.“
- **S22. M5 lässt eine echte Möglichkeit aus** [B]. Sehr große Plattformen müssen eine Empfehlung ohne Profil anbieten (fakten.md 3.1, Art. 38 DSA, von mir nicht erneut geprüft). „Feeds selbst einstellen“ ergänzen: „Sehr große Apps müssen in der EU einen Feed ohne Profil anbieten. Such in den Einstellungen nach ‚nicht personalisiert‘.“
- **S23. M6 überfordert 10-Jährige vermutlich** [E]. Sieben Rätsel in 30 Minuten, dazu Zeitfenster über Mitternacht, Preis je 1.000 Anzeigen und Anteile. Zu offener Frage 2: In user stehen die Beträge fertig da, das Kind ordnet nur zu, wer wofür zahlt. Herkunft auf vier Karten kürzen.
- **S24. Erlaubnis in M5** [E]. „ERLAUBNIS von Nyx (NEON)“ gilt für ein Protokoll, das Frau Demir bekommen hat. Kodex 1 verlangt die Erlaubnis der zuständigen Person. Neu: „ERLAUBNIS von Frau Demir: Mos Protokoll lesen. Von NEON: im eigenen Testlabor bauen.“ Unklar bleibt, wer als erfundene Person „Mo“ 47 Minuten geschaut hat. Satz ergänzen: „Die AG hat eine Woche nach einem ausgedachten Plan geschaut.“

**Sprache**

- **S25. Pronomen bei neutralen Figuren** [B]. M8-Spec: „Nyx MUST sagen, dass **sie** eine Spielfigur ist“. Neu: „Nyx MUST sagen, eine Spielfigur zu sein und keinen echten Menschen zu ersetzen.“ M6-Spec: „dass **er** Planino gern nutzt … dass **er** die App mögen darf“. Neu: „WHEN Raptor schreibt, Planino gern zu nutzen und nichts zu verbergen zu haben, THEN antwortet Nyx ohne Vorwurf, dass das in Ordnung ist …“. In den Kindertexten selbst fand ich keine solche Stelle. Gendern mit Doppelpunkt ist durchgehend eingehalten.

### KANN

- **K1.** M5: Titel der Karten nüchterner, Länge ergänzen (MUSS 12). Die zwei reißerischen Titel sind als Lerngegenstand begründet.
- **K2.** M5 D12 „Muss Raptor auch nicht peinlich sein“ spricht über Raptor statt mit Raptor. Neu: „Das merkt kaum jemand, Raptor. Der Feed ist auf Minuten gebaut.“
- **K3.** M8 `room.m8.kodex`: Auch eine Täterperson kann sich „sicher“ anfühlen. Ergänzen: „… und die nicht wollen, dass du etwas verheimlichst.“
- **K4.** M7 `folder.m7` nennt die Technik statt der Hilfe. Neu: „Hilfe holen ist kein Petzen.“
- **K5.** M7 `pixel.m7.tante`: „war ich mal dran“ ist unklar. Neu: „In meiner alten Gruppe ging es mal gegen mich.“

### Wie es zwei Kinder erleben [E]

- **Selbst betroffen:**
  - M7 kann die eigene Lage wegdefinieren (U6) und zeigt eine sehr schnelle Lösung (S1).
  - M8 warnt nicht vor dem eigentlichen Thema (U3), endet sehr glatt (S11) und nimmt danach die passende Nummer weg (U7).
  - Tragfähig: Die Schuldfrage ist ohne Bedingung beantwortet, und der Ausstieg ist mit einer Aktion möglich.
- **Selbst gemobbt:** Bekommt einen Ausweg, aber keine klare Benennung der Tat (S6). Beim Weiterleiten von Nacktbildern wird es versehentlich freigesprochen (U5).

---

## C. Quellenprüfung (22.12.2026)

Webseiten wurden über ein Lesewerkzeug mit Zusammenfassung geöffnet, Gesetzestexte also **nicht Wort für Wort** gelesen. Das eco-Factsheet lag als PDF im Volltext vor.

| Aussage im Plan | Ergebnis | Quelle |
|---|---|---|
| 116 111, Mo bis Sa 14 bis 20 Uhr, kostenlos, anonym | bestätigt. Angaben zu Feiertagen fehlen dort | https://www.nummergegenkummer.de/kinder-und-jugendberatung/kinder-und-jugendtelefon/ |
| Chat und Mail dort | Chat Mo bis Sa 14 bis 20 Uhr, Mail jederzeit, einmalige Anmeldung mit Fantasienamen | https://www.nummergegenkummer.de/kinder-und-jugendberatung/online-beratung/ |
| krisenchat rund um die Uhr, unter 25, kostenlos | bestätigt. Anonymität nicht klärbar | https://krisenchat.de/ |
| juuuport, Antwort in zwei Tagen | bestätigt, „vertraulich und kostenlos“. „Nicht für Notfälle“ konnte ich dort nicht lesen | https://www.juuuport.de/beratung |
| Hilfe-Telefon 0800 22 55 530, Zeiten | bestätigt. **Zusätzlich nicht am 24. und 31.12.** | https://www.hilfe-portal-missbrauch.de/hilfe-telefon |
| Elterntelefon, Zeiten | bestätigt | https://www.nummergegenkummer.de/elternberatung/elterntelefon/ |
| § 176b StGB | Strafrahmen 3 Monate bis 5 Jahre bestätigt. „Unter 14“ steht nicht in der gelesenen Zusammenfassung, sondern stammt aus fakten.md | https://www.gesetze-im-internet.de/stgb/__176b.html |
| § 184b StGB, Besitz und Verbreitung | bestätigt. Die Ausnahme in Abs. 5 nennt staatliche und berufliche Pflichten, keine Eltern | https://www.gesetze-im-internet.de/stgb/__184b.html |
| § 184c StGB | bestätigt, samt Ausnahme für einvernehmlich Hergestelltes zum persönlichen Gebrauch | https://www.gesetze-im-internet.de/stgb/__184c.html |
| Kein Screenshot, auch nicht als Beweis | bestätigt | https://www.soundswrong.de/ und Factsheet eco/FSM/jugendschutz.net: https://eco.de/wp-content/uploads/dlm_uploads/2023/11/20231118_eco_factsheet_beschwerdestelle.pdf |
| Zusammen die Polizei fragen, was mit Bildern passiert | bestätigt. Das Factsheet rät zusätzlich „mit dem Gerät zur Polizei gehen“ und Löschen „ggf. in Absprache mit der Polizei“. Dass der Plan zum Löschen schweigt, ist vertretbar | https://www.polizeifuerdich.de/deine-themen/handy-smartphone-internet/cybergrooming/ |
| Mobbing durch eine oder mehrere Personen | bpb: „einem bis mehreren Tätern“, über Wochen oder Monate | https://www.bpb.de/lernen/angebote/grafstat/mobbing/46499/sachanalyse-mobbing/ |
| 19 Prozent Cybergrooming 2026 | Zahl bestätigt. Altersspanne „8 bis 17“ stand nicht in der gelesenen Fassung | https://www.medienanstalt-nrw.de/presse/pressemitteilungen/pressemitteilungen-2026/2026/september/cybergrooming-studie-2026.html |
| TikTok, EU-Entscheidung | 17.12.2026, 1,91 Mrd. Euro bestätigt. „Nicht rechtskräftig“ steht dort nicht, das stützt sich auf fakten.md. „Vorläufig“ (MUSS 5) ist für TikTok überholt, gilt laut fakten.md aber für Meta | https://digital-strategy.ec.europa.eu/en/news/commission-fines-tiktok-eur191-billion-breaching-digital-services-act |
| Art. 8 DSGVO, Art. 28 Abs. 2 DSA | bestätigt (nichtamtliche Wiedergaben) | https://dsgvo-gesetz.de/art-8-dsgvo/ und https://www.eu-digital-services-act.com/Digital_Services_Act_Article_28.html |

**Nicht geprüft oder nicht prüfbar**
- Anonymität und Datenspeicherung bei krisenchat, Notfallregeln von juuuport (Seite fehlerhaft).
- §§ 185 und 241 StGB, das Verfahren gegen Meta, der Stand weiterer EU-Vorhaben.
- Lösbarkeit der Rätsel und Wortzahlen der Pläne: übernommen. Selbst gezählt sind nur Panel, Schutzkarten und mein Entwurf der Karte zu M7.
- Kein Kind und keine Fachstelle hat die Texte gesehen. Alle Wirkungsaussagen sind Einschätzung und ersetzen die Fachprüfung nicht. Das gilt besonders für U3, U5, U9 und U11.
