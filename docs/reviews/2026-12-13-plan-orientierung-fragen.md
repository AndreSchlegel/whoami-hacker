# Orientierung und Hinweise: Fragen an die Projektverantwortlichen

Diese Fragen gehören zum OpenSpec-Change `add-orientierung-und-hinweise` (Planungsstand 2026-12-13). Hier stehen nur Fragen zu Gestaltung, Spielgefühl und Jugendschutz, alles andere ist in `design.md` entschieden und begründet. Alle zehn Fragen sind am 2026-12-13 entschieden: jeweils die Empfehlung (A), außer F7 = (B). Specs und Tasks setzen genau diese Entscheidungen um.

## F1 Wo und wie wird die aktuelle Aufgabe angezeigt?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

**Empfehlung: (A).**

- **(A) Als Eintrag in der Taskleiste, aufklappbar.** Zugeklappt stehen dort Mission und Aufgabe, gekürzt, wenn der Platz knapp wird. Ein Klick klappt den Missionstitel und den ganzen Satz auf. Im Prolog steht derselbe Eintrag in einer schmalen Leiste unter dem Smartphone. Die Aufgabe ist immer sichtbar, verdeckt keine Fenster und sitzt dort, wo man sie von echten Rechnern kennt (unten). Nachteil: Bei 1024 × 768 mit „Sehr groß“ bleibt manchmal nur „M2“ stehen, und für den ganzen Satz muss man aufklappen.

  ```
  │ nova@neon · [Rang: Glow] │ [◎ M2 · Finde Frau Demirs Notizen in „Dat… ▴] │ [Terminal] [Dateien] │ [💡 Hilfe] │
  ```

- **(B) Als kleine Karte oben rechts auf dem Desktop,** wie die Auftragsliste in vielen Spielen. Der Satz steht immer ganz da. Nachteil: Die Karte liegt über Fenstern bzw. Hintergrund, braucht eine eigene Ein-/Aus-Logik und konkurriert oben mit Tipp-Karten und der Systemanzeige.

  ```
  ┌──────────────────────────────┐
  │ Mission 2 · Aufgabe          │
  │ Finde Frau Demirs Notizen in │
  │ „Dateien“ oder im Terminal.  │
  └──────────────────────────────┘
  ```

- **(C) Nur auf Abruf im Hilfe-Panel.** Oben im Panel steht die Aufgabe, sonst nirgends. So bleibt es am ruhigsten, und es entsteht kein neues Element. Nachteil: Wer nicht weiß, dass Hilfe auch „Was soll ich tun?“ beantwortet, sieht die Aufgabe nie. Das ist genau das Problem aus dem Test.

Bei (A) steht die Aufgabe zusätzlich oben im Hilfe-Panel.

## F2 Was darf leuchten, wenn kein Tipp aktiv ist?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

Heute leuchten ohne Tipp alle neuen, noch nie geöffneten Apps gleichzeitig, nach dem Neuladen z. B. Browser, Pinnwand und Dateien.

**Empfehlung: (A).**

- **(A) Immer höchstens ein Symbol, nach fester Reihenfolge.** Zuerst das Ziel des Tipps. Sonst Chat bzw. Mail, wenn dort Ungelesenes liegt. Sonst die neue App, in der die aktuelle Aufgabe spielt. Alle anderen neuen Apps tragen nur „Neu“. Der Blick geht immer an genau eine Stelle, erst „lesen“, dann „handeln“. Nachteil: Neue Apps, die gerade nicht dran sind, fallen weniger auf (sie haben weiterhin „Neu“).
- **(B) Wie heute: Jede neue App leuchtet, bis sie geöffnet wird.** Ungelesene Nachrichten leuchten zusätzlich. Man entdeckt alles Neue, aber nach Auftragsannahme und Neuladen leuchten drei bis vier Symbole, und keines sagt „hier geht's weiter“.
- **(C) Ohne Tipp leuchtet nichts.** Neue Apps haben nur „Neu“, Nachrichten nur die Zahl. Am ruhigsten, aber nach dem Wegklicken eines Tipps oder nach dem Neuladen fehlt jede Lenkung, und die Lücke aus dem Test (Grenze) wäre nur durch Tipps gedeckt.

## F3 Wie viel zeigt die Aufgabenanzeige im Stil root?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

Im Stil root gibt es sonst weniger Hilfe (keine proaktiven Angebote, knappere Texte).

**Empfehlung: (A).**

- **(A) Kürzer, ohne App-Namen, außer bei Wahlen im Chat.** Zum Beispiel „Finde Frau Demirs Notizen.“ statt „… in ‚Dateien‘ oder im Terminal.“. An Grenzen steht der Chat immer dabei, weil man dort sonst stecken bleibt. Das passt zum Stil: Man weiß, was zu tun ist, und sucht sich den Weg selbst.
- **(B) Genauso wie im Stil admin.** Das ist einfacher zu schreiben und zu prüfen, aber root unterscheidet sich hier nicht.
- **(C) Nur die Mission („M2“), die Aufgabe erst nach Aufklappen.** Am wenigsten Hilfe, aber das Aufklappen ist dann fast immer nötig, und die Anzeige verliert ihren Zweck.

## F4 Wann gilt eine Chat-Nachricht als gelesen?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

Heute leuchtet im Chat jede Nachricht, die seit dem Öffnen gekommen ist, bis man die Unterhaltung verlässt. Bleibt das Chat-Fenster offen, leuchten deshalb oft Dutzende. Zahl am Symbol, Leuchten und „neu“ sollen künftig demselben Zustand folgen.

**Empfehlung: (A).**

- **(A) Sobald sie sichtbar im vorderen Chat-Fenster stand.** Eine Nachricht, die ankommt, während das Terminal davor liegt, bleibt ungelesen. Das Chat-Symbol zeigt dann „1“ und leuchtet. Beim Erscheinen pulsiert die Nachricht kurz, danach ist der Rahmen weg. Das kommt dem echten Lesen am nächsten und deckt genau die Fälle ab, in denen man an der Grenze stecken bleibt. Etwas mehr Technik (Sichtbarkeit messen).
- **(B) Sobald die Unterhaltung geöffnet ist** (auch wenn das Fenster hinten liegt). Einfacher, aber eine Nachricht, die im offenen, verdeckten Chat ankommt, gilt sofort als gelesen. Dann gibt es keine Zahl und kein Leuchten, und die Lücke an der Grenze bleibt.
- **(C) Beim Schließen der Unterhaltung** (wie heute). Behebt das Problem nicht.

## F5 Was steht im Verlauf, wenn man Nyx selbst etwas fragt?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

Fest steht: Eingetippter Text wird nie gespeichert (nicht im Spielstand, nicht im Export-Code, nicht im Browser-Speicher). Fragen und Antworten verschwinden beim Verlassen der Unterhaltung. Offen ist nur, was währenddessen zu sehen ist.

**Empfehlung: (A).**

- **(A) Ein neutraler Platzhalter statt des eigenen Texts.** Im Verlauf steht „Du hast Nyx etwas gefragt.“, darunter Nyx' Antwort. Wer trotz des Hinweises eine Adresse oder Nummer tippt, sieht sie danach nicht „verschickt“ im Chat stehen. Das passt zur Entscheidung, Login-Versuche nur als Kategorie ohne Klartext zu zeigen. Nachteil: wirkt etwas weniger wie ein echter Chat.

  ```
  ┌ NEON-Chat ──────────────────────────────┐
  │ Nyx: Was machen wir mit Lenas Ordner?    │
  │ [Raptors Trick] [Frau Demir fragen] …    │
  │                Du hast Nyx etwas gefragt.│
  │ Nyx: Gerade geht es darum: Antworte hier │
  │ im Chat, was mit Lenas Ordner passiert.  │
  ├──────────────────────────────────────────┤
  │ Frag Nyx: [______________________] [➤]  │
  │ Schreib hier nie echte Namen, Adressen,  │
  │ Passwörter oder Telefonnummern.          │
  └──────────────────────────────────────────┘
  ```

- **(B) Der eigene Text bleibt sichtbar, bis man die Unterhaltung verlässt** (nur im Arbeitsspeicher, nie gespeichert). Fühlt sich wie ein echter Chat an. Nachteil: Eingetippte persönliche Daten stehen sichtbar im Verlauf, als hätte Nyx sie bekommen.
- **(C) Keine eigene Blase, nur Nyx' Antwort.** Am sparsamsten, aber man sieht nicht, worauf Nyx antwortet, besonders bei mehreren Fragen hintereinander.

## F6 Wie deutlich wird der fremde Rechner markiert?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

Bisher merkt man kaum, ob man auf dem eigenen NEON-Notebook oder per Fernwartung auf dem ag-pc bzw. kiste-pc arbeitet. Wie man sich verbindet (Anmeldung), plant ein eigener Change. Hier geht es nur um die Anzeige.

**Empfehlung: (A).**

- **(A) Kennung in der Taskleiste und markierte Fenster.** In der Taskleiste steht „💻 Dein Notebook“ bzw. „⇄ Verbunden mit ag-pc (Fernwartung)“. Fenster, die auf dem fremden Rechner arbeiten (Terminal, Dateien, Netzwerkkarte, Kryptolabor, Systemanzeige), bekommen eine eigene Akzentfarbe, einen doppelten Rahmen und im Titel „– auf ag-pc“. Auch der Rechnername im Prompt erscheint in dieser Farbe. Mail, Chat und Bericht bleiben unverändert. So sieht man genau, was fremd ist und was einem selbst gehört. Nachteil: eine Farbe mehr im Neon-Look.

  ```
  ╔═ Terminal – auf ag-pc ═══════╗   ┌─ Mail ─────────────────┐
  ║ nova@ag-pc:~$ ls             ║   │ Frau Demir: Auftrag …  │
  ╚══════════════════════════════╝   └────────────────────────┘
  │ nova@neon · ⇄ Verbunden mit ag-pc (Fernwartung) · [Rang: Spark] │ [◎ M2 · …] │ [Terminal] [Mail] │ [💡 Hilfe] │
  ```

- **(B) Nur Kennung in der Taskleiste und farbiger Prompt.** Ruhiger, aber Dateien, Netzwerkkarte und Kryptolabor sehen weiter aus wie eigene Apps. Damit bleibt das Problem in den Fenstern bestehen.
- **(C) Der ganze Bildschirm bekommt bei Verbindung einen farbigen Rand** (wie bei Fernwartungsprogrammen). Sehr deutlich, aber dann wirken auch Mail und Chat „fremd“, obwohl sie auf dem eigenen Notebook laufen.

## F7 Wo wird der Bericht verfasst?

**Entschieden am 2026-12-13: (B), abweichend von der Empfehlung.** Das Formular wandert in die Mail-App als Reiter „Bericht verfassen“, die eigene App „Bericht“ entfällt (design.md D17).

Fest steht: Jeder abgeschickte Bericht landet als Mail im neuen Ordner „Gesendet“, und die Antwort kommt als Mail in den Posteingang. Offen ist, wo man ihn schreibt (ankreuzt).

**Empfehlung: (A).**

- **(A) Die App „Bericht“ bleibt, sieht aber aus wie „Neue Mail verfassen“.** Oben stehen „An: Frau Demir“ und „Betreff: Bericht …“, unten „Bericht senden“. Tipps, Aufgabentexte, Hilfe und die Missionen verweisen schon auf „Bericht“, deshalb bleibt alles stimmig. Der kleinste Umbau.

  ```
  ┌─ Bericht ─────────────────────────────┐      ┌─ Mail ─ [Posteingang] [Gesendet] ─┐
  │ An: Frau Demir                         │  →   │ An Frau Demir: Bericht SkinGen    │
  │ Betreff: Bericht zum AG-Laptop         │      │ Funde: getarnter Prozess, …       │
  │ Was hast du gefunden?  ☑ … ☐ …         │      │ Empfehlungen: Passwörter ändern … │
  │                    [Bericht senden]    │      └───────────────────────────────────┘
  └────────────────────────────────────────┘
  ```

- **(B) Das Formular wandert in die Mail-App** („Bericht verfassen“ als Knopf oder Reiter), und die App „Bericht“ entfällt. Das ist am konsequentesten (alles Schriftliche läuft über Mail), aber ein größerer Umbau. Außerdem wird die Mail-App mit Posteingang, Gesendet, Postfach der Kiste und Formular voll, gerade bei 1024 × 768.
- **(C) Wie (A), dazu in der Mail-App ein Knopf „Bericht schreiben“,** der die App „Bericht“ öffnet. Zwei Wege zum selben Ziel, etwas mehr zu testen.

## F8 Wie zeigt der Chat die Zeit?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

Fest steht: Es gibt nur Zeit in der Spielwelt, fest aus dem Inhalt. Echte Uhrzeiten, „zuletzt online“ und „vor 5 Minuten“ gibt es nicht.

**Empfehlung: (A).**

- **(A) Spieltag und Uhrzeit als Trennzeile:** „— Tag 3 · 16:20 —“, sobald sich die Spielzeit ändert. Das kennt man von Messengern, es braucht kaum Platz, und man sieht, dass zwischen Missionen Tage liegen. Bewusst ohne Wochentag, damit nichts mit Story-Details wie „seit Dienstag“ kollidiert.
- **(B) Erzählende Trenner:** „Am nächsten Nachmittag“, „Etwas später“. Das klingt wärmer, braucht aber für jeden Abschnitt einen eigenen Text, der lektoriert werden muss, und ist schlechter zu vergleichen.
- **(C) Keine Zeit, nur Missionstrenner.** Am ruhigsten, aber innerhalb einer Mission fehlt jede zeitliche Orientierung.

## F9 Wählt man Avatar und Farbe schon am Anfang?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

Fest steht: Die Auswahl ist fest (Symbole und die Initiale des Hackernamens, sechs Farben), ohne Fotos, eigene Zeichen oder Gesichter. Sie ist jederzeit in den Einstellungen änderbar.

**Empfehlung: (A).**

- **(A) Bei der Namenswahl, mit Vorauswahl.** Unter dem Hackernamen stehen Avatare und Farben. Vorausgewählt sind Initiale und Standardfarbe, man muss also nichts wählen. Das passt zum Moment „Ich werde Teil von NEON“ und dauert nur Sekunden.

  ```
  Dein Hackername: [nova_____] [Vorschlag]
  Avatar:  (N) ◆ ⚡ 〰 ★ ◐ ▲ ✦ ⬢      Farbe: ● ● ● ● ● ●
  Vorschau:  (N) nova
  ```

- **(B) Nur später in den Einstellungen.** Der Einstieg bleibt so kurz wie heute, aber viele finden die Wahl nie.
- **(C) Gar keine Wahl, nur Initiale und feste Farbe.** Am einfachsten, aber der Wunsch nach einer eigenen Figur bleibt offen.

## F10 Lassen sich frühere Missionen im Chat zuklappen?

**Entschieden am 2026-12-13: (A), wie empfohlen.**

**Empfehlung: (A).**

- **(A) Ja, wie auf der Pinnwand.** Jede Mission ist ein Abschnitt mit Überschrift und Anzahl („Mission 2 · Unter der Oberfläche (18)“). Beim Öffnen ist die aktuelle Mission aufgeklappt, frühere sind zugeklappt, und der Zustand wird nicht gespeichert. Der Chat bleibt kurz, und Pinnwand und Chat funktionieren gleich.
- **(B) Nein, nur Überschriften als Trenner.** Alles bleibt sichtbar, und man scrollt. Mit Screenreader kann man trotzdem über Überschriften springen. Nach vier Missionen wird der Verlauf aber lang.
- **(C) Frühere Missionen ganz ausblenden,** mit dem Knopf „Frühere Missionen zeigen“. Noch ruhiger, aber anders als die Pinnwand.
