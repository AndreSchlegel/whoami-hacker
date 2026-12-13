# Design: Orientierung und einheitliche Hinweise

## Context

Zur Motivation siehe `proposal.md`, Abschnitt „Why“. Der Stand auf `main` (Spielstand v9):

- **Hervorhebung:** `Desktop.tsx` setzt `attn` auf das Ziel des Tipps (`TIP_TARGET`), sonst auf **jede** App in `state.newApps`. `Feedback.tsx` hängt `tip-target` und `attn` per DOM an das Ziel und verankert die Tipp-Karte daneben. `Phone.tsx` lässt neue Apps leuchten, solange keine Benachrichtigung steht. Im Chat leuchten neue Nachrichten über `useSeen`. Das ist eine Laufzeit-Marke, die nicht gespeichert wird.
- **Chat-Leuchten:** `ConvView` legt beim Öffnen `firstUnseen` fest (`useSeen`, nicht gespeichert). Jede Nachricht ab diesem Index trägt `attn`, bis die Unterhaltung verlassen wird. Bleibt das Chat-Fenster offen, was auf dem Desktop die Regel ist, leuchtet deshalb jede seither angekommene Nachricht, oft eine ganze Mission lang. Das ist Befund 6.
- **Ungelesen:** `state.unread` ist eine Menge von Unterhaltungen ohne Zahl. Am Chat-Symbol steht ein Badge „✉“, im Chat-Menü ein „neu“. Mails haben keinen Lesestand.
- **Hilfe:** `HintPanel.tsx` liegt mit `position: fixed` unten rechts (`.hint-area`) als gefüllter, orangefarbener Knopf. Die Taskleiste hält rechts 9 rem frei. Knopf und Taskleiste haben unterschiedliche Höhen, und der Knopf ragt über die Leiste.
- **Erfolgs-Effekt:** `glow3` (drei Pulse) gibt es nur für `crypto.hack`. `hack` und `net.hack` im Terminal nutzen noch `glow` mit `infinite`.
- **Story:** 42 Beats in `story.ts`. Tipps gibt es nur bei `p2-phone`, `m1-desktop`, `m2-post`, `m3-post`, `m3-auftrag`, `m4-post`, `m4-auftrag` und `m4-postfach`.

## Prüfung aller Beats: Wo zeigt nichts auf die nächste Handlung?

Geprüft ist jeder Beat von `p2-phone` bis `m4-neon`, jeweils im normalen Durchlauf. Die Frage war: Wo findet die nächste Handlung statt, und was lenkt heute dorthin (Tipp, Leuchten, „Neu“, Chat-Nachricht)? Die Grenzen sind die gemeldeten Fälle, L4 bis L9 sind zusätzliche Funde.

| # | Beat | Nächste Handlung | Heute | Lücke | Abhilfe in diesem Change |
|---|---|---|---|---|---|
| L1 | `m2-grenze` | Wahl im NEON-Chat | nur ✉ am Chat, Hilfe verweist auf den Auftrag | **ja** (gemeldet) | Tipp `tip.m2.grenze` → Chat, Hilfe nennt den Chat, Knopf „Chat öffnen“, Aufgabe |
| L2 | `m3-grenze` | Wahl im NEON-Chat | wie L1 | **ja** | `tip.m3.grenze` → Chat, `hint.grenze.m3` nennt den Chat |
| L3 | `m4-grenze` | Wahl im NEON-Chat | Okafors Frage kommt als **Mail**, die Wahl steht im **Chat**, die Hilfe zeigt auf den **Auftrag**: drei Orte | **ja** | `tip.m4.grenze` → Chat, Mail-Zahl „1“ informiert, Hilfe nennt Chat und Auftrag |
| L4 | `m2-auftrag` → `m2-finden` | Raptor kennenlernen, dann Dateien | Kein Tipp auf den Chat (anders als M3/M4); Dateien leuchtet, die Anweisung steht im Chat | **ja** | `tip.m2.chat` → Chat (wie `tip.m3.chat`) |
| L5 | `m2-bericht`, `m3-bericht`, `m4-bericht` | Formular in „Bericht“ | `unlockApp` ist idempotent, daher kein „Neu“ ab M2; nur eine Chat-Nachricht zeigt hin, danach markiert nichts den Bericht | **ja** | Formular wandert in die Mail-App (D17, F7 = B): „Neu“ am Mail-Symbol und am Reiter „Bericht verfassen“; Mail ist Fokus-App des Beats und leuchtet nach der Vorrang-Regel |
| L6 | `m2-prozess` (auch `m3-geraete`, `m4-pruefsumme`, `m4-postfach`, `m4-schluessel`) | Nyx verweist auf einen neuen Handbuch-Eintrag | Nur die kurze Meldung „Neu im Handbuch“, das Symbol bleibt unmarkiert | **ja** (klein) | „Neu“ am Handbuch-Symbol, ohne Leuchten |
| L7 | `m3-profile` | Browser (Mikas Profil) | Browser und Chat sind beide neu und leuchten **beide**, die Anweisung steht im Chat | **ja** (zwei Ziele) | Vorrang-Regel: zuerst Chat (ungelesen), danach Browser (Fokus, neu) |
| L8 | `m4-board`, `m8-workshop`, `m10-report`, `m12-whoami` | neue App bzw. neuer Reiter (Pinnwand, Werkstatt, „Bericht verfassen“ in Mail, Terminal) | Die neue App leuchtet, die Anweisung dazu steht ungelesen im Chat (nur ✉) | Reihenfolge unklar | Vorrang-Regel: erst Chat, dann die neue App |
| L9 | jeder Beat nach dem Neuladen | wie vor dem Neuladen | Ein mit „OK“ weggeklickter Tipp ist weg, und alle ungeöffneten neuen Apps leuchten zugleich (Beobachtung des Orchestrators) | **ja** | Vorrang-Regel mit gespeichertem Lesestand: höchstens ein Ziel; Aufgabenanzeige |
| – | `m2-grenze` nach „fragen“ | Kopie im Terminal lesen | Nyx nennt den Befehl im Chat | nein | Aufgabe wechselt zum Schritt „Kopie lesen“ |
| – | `m4-schluessel` nach „Telefon“ | Backup entschlüsseln | Chat-Nachricht, Kryptolabor ist schon bekannt | nein | Aufgabe wechselt zum Schritt „entschlüsseln“ |
| – | `p5-nyx` | Nyx prüfen und Fake blockieren (zwei Unterhaltungen) | Benachrichtigung zeigt jeweils eine | nein | Aufgabe nennt erst das Prüfen, dann die andere Nachricht |
| – | Overlays (`p4`, `p7`, `p9`, `m7-*`, `m11`, `m13`, `m*-glow/-flare/-neon`) | Fenster lesen und schließen | modal mit Fokus | nein | gemeinsamer Aufgabentext |

Die übrigen Beats sind ohne Befund: `p2-phone`, `p3-hidden`, `p8-kodex`, `m1-desktop`, `m2-post`, `m2-finden`, `m2-versteckt`, `m3-post`, `m3-auftrag`, `m3-orientieren`, `m3-geraete`, `m3-dns`, `m4-post`, `m4-auftrag`, `m4-notiz`, `m4-pruefsumme` und `m4-postfach`. Bei ihnen leitet ein Tipp oder eine Chat-Nachricht zusammen mit einer neuen App eindeutig weiter, sobald die Vorrang-Regel gilt.

Nicht Teil dieses Changes ist Review M4, Kann 8: „Mail zeigen“ in H3 öffnet den falschen Reiter. Das bleibt ein eigener kleiner Fix.

## Goals / Non-Goals

**Goals:**
- Ein Kind findet an jeder Stelle von Prolog bis Mission 4 ohne Hilfe heraus, *wo* es weitergeht, und mit der Aufgabenanzeige auch *was* zu tun ist.
- Ein einziges, festgelegtes Hinweissystem, das sich in Tests prüfen lässt.
- Die Taskleiste wirkt einheitlich, und die Hilfe gehört sichtbar dazu.

**Non-Goals:**
- Keine Missionsliste oder Checkliste mit erledigten Schritten (Druck, Spoiler).
- Kein Pfeil, der Klick für Klick führt. Tipps erklären weiterhin nur die Bedienung.
- Keine neuen Story-Texte außer den Tipps an Chat-Wahlen und den geänderten Grenz-Hilfen.
- Kein Umbau des Postfachs der Kiste. Es bekommt keine Zahl (D6).

## Decisions

### D1 Aufgabentext je Beat, in der Story verankert

Beats bekommen zwei optionale Felder:

- `task`: entweder ein Textschlüssel oder eine Liste `{ text, if }` mit derselben Bedingungsform wie bei Effekten. Es gilt der erste passende Eintrag.
- `focus`: die App, in der die Aufgabe spielt, ebenfalls einfach oder als Liste mit `if`.

Die Texte stehen in `texts.ts` unter `task.<beatId>[.<schritt>]` mit den Varianten `user`, `admin` und `root`. Dafür gilt die vorhandene Rückfallregel `root` → `admin`. Beats mit Overlay ohne eigenen Text nutzen `task.overlay`. Nach dem letzten Beat gilt `task.end`.

- *Warum in der Story:* Aufgabe und Fokus gehören zum Beat wie Tipps und Rätsel. So prüft ein generischer Test „jeder Beat hat eine Aufgabe“, und neue Missionen vergessen sie nicht.
- *Alternative:* eine eigene Tabelle `TASKS` nach Beat-ID. Verworfen, weil sie bei neuen Beats leicht vergessen wird.
- *Alternative:* den Text aus dem Rätsel ableiten (`puzzle.id`). Verworfen, weil Grenzen, Overlays und Schritte nach einer Wahl kein eigenes Rätsel haben.

Die Missionsnummer kommt aus `MISSIONS` (`missions.ts`): Es gilt die letzte Mission, deren `firstBeat` vor oder auf dem aktuellen Beat liegt. Der Titel kommt aus `mission.mN.title`, für den Prolog aus einem neuen Schlüssel.

### D2 Stilunterschiede und Länge der Aufgabentexte

- **user:** konkret und mit App-Name („… in der App „Dateien“ oder im Terminal“).
- **admin:** mit App-Name, knapper.
- **root:** nur das Ziel, ohne App-Name. Ausnahme sind Wahlen im Chat, dort steht der Chat immer dabei (Orientierung vor Anspruch).

Alle Texte haben höchstens 70 Zeichen, im Stil root höchstens 50.

Das Lesebudget bleibt unberührt. Aufgabentexte zählen nicht zu den 900 Wörtern, weil sie (a) keine neue Information bringen, sondern nur zusammenfassen, was Mail oder Chat gerade gesagt haben, (b) zugeklappt nur gekürzt in der Taskleiste stehen und (c) freiwillig sind, also nicht gelesen werden müssen, um weiterzukommen. Die harte Zeichengrenze verhindert, dass auf diesem Weg doch neuer Lesestoff entsteht. Ein Test misst sie.

**Entwurf der Texte im Stil admin.** Beim Umsetzen prüft das Lektorat die Texte und ergänzt `user` und `root`:

| Beat | Text (admin) | Fokus |
|---|---|---|
| `p2-phone` | Öffne die neue Nachricht oben auf dem Handy. | messages |
| `p3-hidden` | Löse das Rätsel auf der NEON-Seite. | phoneBrowser |
| `p4-name` | Such dir einen Hackernamen aus. | – |
| `p5-nyx` | Prüf in der NEON-App, ob Nyx echt ist. · *danach:* Schau dir die andere neue Nachricht an. | neon / messages |
| `p8-kodex` | Lies den Kodex von NEON in der NEON-App. | neon |
| `m1-desktop` | Öffne deine Mail und lies den Auftrag. | mail |
| `m3-profile` | Sammle im Browser Hinweise aus Mikas Profil. | browser |
| `m4-board` | Finde Mikas Passwort mit Hinweisen von der Pinnwand. | pinnwand |
| `m8-workshop` | Bau in der Werkstatt ein starkes Passwort. | werkstatt |
| `m10-report` | Schreib den Bericht in der Mail unter „Bericht verfassen“. | mail |
| `m11-check` | Beantworte die Fragen im Check. | – |
| `m12-whoami` | Tipp deinen ersten Befehl im Terminal. | terminal |
| `m2-post`, `m3-post`, `m4-post` | Lies die neue Mail und entscheide über den Auftrag. | mail |
| `m2-auftrag` | Lies im NEON-Chat, wer heute dabei ist. | chat |
| `m2-finden` | Finde Frau Demirs Notizen in „Dateien“ oder im Terminal. | dateien |
| `m2-versteckt` | Such auf dem ag-pc nach dem, was man nicht gleich sieht. | terminal |
| `m2-grenze` | Antworte im NEON-Chat: Was passiert mit Lenas Ordner? · *nach „fragen“:* Lies die Datei, die Lena freigegeben hat. | chat / terminal |
| `m2-prozess` | Halte im Terminal das Programm an, das den Laptop bremst. | terminal |
| `m2-bericht`, `m3-bericht`, `m4-bericht` | Schreib den Bericht in der Mail unter „Bericht verfassen“. | mail |
| `m3-auftrag` | Lies im NEON-Chat, wer dir heute hilft. | chat |
| `m3-orientieren` | Finde im Terminal heraus, wie der kiste-pc ins Netz kommt. | terminal |
| `m3-geraete` | Finde das auffällige Gerät und markiere es in der Karte. | netzkarte |
| `m3-grenze` | Antworte im NEON-Chat: Was passiert mit den Gäste-Geräten? | chat |
| `m3-dns` | Finde heraus, warum keine Webseite lädt, und behebe es. | terminal |
| `m4-auftrag` | Lies im NEON-Chat, wen Nyx dir vorstellt. | chat |
| `m4-notiz` | Entschlüssle die Notiz der Technik-AG im Kryptolabor. | kryptolabor |
| `m4-pruefsumme` | Prüf im Kryptolabor, welches Backup echt ist. | kryptolabor |
| `m4-postfach` | Finde im Postfach der Kiste die Phishing-Mails. | mail |
| `m4-grenze` | Antworte im NEON-Chat auf Herrn Okafors Frage. | chat |
| `m4-schluessel` | Entscheide im NEON-Chat, wie der Schlüssel kommt. · *nach „Telefon“:* Entschlüssle das echte Backup. | chat / kryptolabor |
| Overlay-Beats | Lies das Fenster und schließ es, wenn du fertig bist. | – |
| Ende | Geschichte bis hierhin geschafft. Neu spielen: „Mission wählen“. | – |

Keiner der Texte nennt ein Passwort, einen Pfad, eine Verschiebung, ein Gerät oder den Ausgang einer Wahl (Spec „Was statt wie“). „Das Programm, das den Laptop bremst“ und „das auffällige Gerät“ übernehmen nur, was Nyx bzw. Pixel schon gesagt haben.

### D3 Ort und Form: Eintrag in der Taskleiste, aufklappbar (Empfehlung F1)

```
┌────────────────────────────────────────────────────────────────────────────────────┐
│ nova@neon · [Rang: Glow] │ [◎ M2 · Finde Frau Demirs Notizen in „Dat… ▴] │ [Terminal] [Dateien] │ [💡 Hilfe] │
└────────────────────────────────────────────────────────────────────────────────────┘
                              ┌─────────────────────────────────────┐
             aufgeklappt  →   │ Mission 2: Unter der Oberfläche      │
                              │ Finde Frau Demirs Notizen in         │
                              │ „Dateien“ oder im Terminal.          │
                              └─────────────────────────────────────┘
```

Der Eintrag ist ein Knopf mit `aria-expanded`. Das Feld öffnet sich nach oben, wie das Hilfe-Panel. Escape und ein Klick außerhalb schließen es. Im Prolog liegt dieselbe Komponente in einer Leiste unter dem Smartphone (`.phone-bar`), zusammen mit der Hilfe. So sieht die Hilfe auf beiden Geräten gleich aus.

- *Alternativen:* siehe `docs/reviews/2026-12-13-plan-orientierung-fragen.md`, F1.

### D4 Vorrang-Regel: höchstens ein leuchtendes Symbol (Empfehlung F2)

Eine reine Funktion `glowTarget(state, openApps)` im Logik-Bereich liefert das eine Ziel oder `null`:

1. Aktiver Tipp mit App-Ziel (`TIP_TARGET`). Am Smartphone geht die Benachrichtigung vor, wie bisher.
2. NEON-Chat bzw. die Nachrichten-App des Smartphones mit Ungelesenem, danach Mail mit Ungelesenem.
3. `focus` des aktuellen Beats, wenn diese App in `newApps` steht.
4. Sonst keines.

Desktop und Smartphone setzen `attn` nur noch auf dieses Ziel. Das Leuchten innerhalb von Apps bleibt wie bisher: neue Nachrichten in der Unterhaltung, neue Handbuch-Einträge in der Liste, Benachrichtigung am Smartphone. Diese Reize stehen in einem geöffneten Fenster und konkurrieren nicht mit den Symbolen. Chat geht vor Mail, weil die Story fast immer über Nyx im Chat weitergeht. Ab M4 kommen Mails dazu, aber dort, wo beides zugleich ungelesen ist (`m4-grenze`), zeigt ohnehin ein Tipp auf den Chat.

- *Warum Stufe 2 vor 3:* In L7 und L8 steht die Anweisung zur neuen App im Chat. Erst lesen, dann handeln.
- *Alternativen:* F2 in der Fragen-Datei.

### D5 Bedeutung der Reize (Tabelle für Spec und Tests)

| Reiz | Bedeutung | Wo | Endet |
|---|---|---|---|
| Glow-Rahmen (`attn`) | Hier geht es weiter | ein App-Symbol nach D4; Benachrichtigung; neue Nachrichten, Handbuch-Einträge in der Liste | Ziel wechselt bzw. angesehen |
| Tipp-Karte (`tip`, `tip-target`) | So bedienst du das (ein Ziel) | neben dem Ziel verankert | Ziel geöffnet, nach vorn geholt, gelesen (Chat) oder „OK“ |
| „Neu“ (Text-Badge) | noch nie geöffnet bzw. gesehen | App-Symbol, Handbuch-Symbol, Pinnwand-Symbol und -Gruppe bei neuen Karten, Mail-Symbol und Reiter „Bericht verfassen“ bei neuem Formular | erstes Öffnen bzw. Sehen |
| Zahl (`count`) | so viele ungelesene Nachrichten | Chat, Mail, Nachrichten und NEON am Smartphone | Lesen |
| Erfolgs-Effekt (`glow3`) | Hack gelungen | Hack-Meldung in Terminal und Kryptolabor | nach drei Pulsen |
| Figurenfarbe und Avatar | wer schreibt | Chat-Köpfe, Kopfzeile, eigene Blasen | nie; kein Reiz, nur Zuordnung |
| Geräte-Akzent (`remote`) | Hier arbeitest du auf einem fremden Rechner | Geräte-Kennung in der Taskleiste, Fenster der Fern-Apps, Rechnername im Prompt | Verbindung endet; leuchtet und pulsiert nie |

Das „✉“ entfällt. Das „neu“ im Chat-Menü an einer Unterhaltung wird zur Zahl, damit dieselbe Information nicht in zwei Formen auftaucht.

Die Zahl ist eine ruhige Pille: Fläche `--c-panel2`, Rahmen `--c-cyan`, Text `--c-text`, ohne Animation und mit Kontrast von mindestens 4,5:1 (Test in `theme.test.ts`). Rot oder die Warnfarbe kommen bewusst nicht vor, denn die Zahl soll informieren und nicht drängen. Ab 10 steht „9+“, was in der Story praktisch nie vorkommt.

### D6 Lesestand: gespeichert, mit Spielstand v10

`unread: ConvId[]` wird durch `readUpTo: Partial<Record<ConvId, number>>` ersetzt, also die Zahl gelesener Nachrichten je Unterhaltung. Neu dazu kommt `readMails: string[]`. Ungelesen und Zahl werden daraus abgeleitet (`unreadCount(state, conv)`, `unreadConvs(state)`). So gibt es nur eine Quelle, und „ungelesen“ und Zahl können nicht auseinanderlaufen.

- `readConv` setzt `readUpTo[conv]` auf die Zahl der *gesehenen* Nachrichten (D13), nicht mehr pauschal beim Öffnen.
- Neue Aktion `readMail`, sobald eine Mail im eigenen Postfach angezeigt wird. Beim Öffnen der App ist das die neueste.
- Das **Postfach der Kiste zählt nicht.** Es ist Arbeitsmaterial des Auftrags und keine Post an die Spieler:in. Eine „6“ am Symbol würde drängen. Es ist schon durch Tipp und Aufgabe erschlossen.
- Blockierte Unterhaltungen (Fake) zählen nicht.
- *Alternative:* die Zahl aus der Laufzeit-Marke `useSeen` ableiten. Verworfen, weil nach dem Neuladen alles als gelesen gälte und die Zahl verschwände (Spec „Hervorhebung nach dem Neuladen“).
- *Alternative:* `unread` behalten und `readUpTo` daneben führen. Verworfen, weil das zwei Quellen für denselben Zustand wären.

**Migration v9 → v10:**
- `readUpTo[c]` = Zahl der Nachrichten, außer `c` steht in `unread`; dann ist es diese Zahl − 1 (genau eine ungelesen). Die alte Menge kennt keine Zahl, und „1“ ist die ehrliche Untergrenze.
- `readMails` = alle Mails mit gesetztem Flag `mail.action:<id>` sowie alle außer der zuletzt angekommenen.
- Neue Fixture `saveV9.ts`, Kette v1 → v10 im bestehenden Test.

Der Export-Code enthält beides. Das sind nur Zahlen und IDs, die Größe wächst kaum.

### D7 Tipps an Chat-Wahlen und ihr Ende

Neue Tipps `tip.m2.chat` (Beat `m2-auftrag`), `tip.m2.grenze`, `tip.m3.grenze` und `tip.m4.grenze`, alle in `TIP_TARGET` → `chat`. Text sinngemäß: „Im Chat wartet eine Frage auf dich. Öffne „NEON-Chat“.“ Ein Tipp endet:

- beim Öffnen des Ziels (wie bisher),
- beim Nach-vorn-Holen über die Taskleiste (`activate`) – neu,
- wenn der Chat die Unterhaltung mit der wartenden Nachricht anzeigt, auch wenn das Fenster schon offen war. Die Chat-App löst dann `dismissTip` aus, sofern `TIP_TARGET[tip] === 'chat'`.

Damit „ein Ziel pro Tipp“ getestet wird, prüft ein generischer Test für alle Tipps in `story.ts`, dass jeder Desktop-Tipp genau ein Ziel in `TIP_TARGET` hat. Er löst den M4-spezifischen Test ab.

### D8 Grenz-Hilfen nennen den Chat

`hint.grenze`, `hint.grenze.m3` und `hint.grenze.m4` bekommen den Satz „Die Frage wartet im NEON-Chat.“. Das Panel zeigt für `NO_HINT_PUZZLES` die Knöpfe „Chat öffnen“ (`requestOpenApp('chat')`) und „Auftrag öffnen“. Text-Entwurf für M2: „Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Was ist erlaubt?“

### D9 Hilfe-Knopf als Element der Taskleiste

Die Taskleiste bekommt einen Platz rechts (`.taskbar-help` in der System-Zone `.taskbar-system`, D20). Dorthin rendert `HintPanel` den Knopf per Portal. Panel und Angebote bleiben in `.hint-area`, die jetzt absolut über dem rechten Ende der Taskleiste sitzt. Am Smartphone ist der Platz in `.phone-bar`. Gibt es keinen Platz (Startbildschirm, Tests ohne Desktop), bleibt es beim bisherigen festen Platz.

Gemeinsame Grundklasse `.taskbar-item` für alle Einträge: `min-height: 2rem`, `padding: 0 0.6rem`, `border-radius: var(--radius)`, Schrift 0.9 rem. Rahmen und Fläche hängen von der Art des Eintrags ab (D20). Die Hilfe ist ein Werkzeugknopf und hebt sich nur durch Rahmen- und Textfarbe `--c-warn` und das 💡 ab, ohne gefüllte Fläche. Das `padding-right: 9rem` der Taskleiste entfällt.

- *Warum Portal statt Umzug:* `HintPanel` behält seinen Zustand und seine Logik (Angebote, Escape, Fokus-Rückgabe). Desktop und Smartphone stellen nur den Platz.
- *Warum nicht gefüllt orange:* Der Wunsch lautet „gleiche Form und gleicher Stil“. Die Warnfarbe am Rahmen hält den Knopf trotzdem auffindbar, und die Angebote von Nyx sitzen als Sprechblase direkt darüber.

Ist kein Rätsel aktiv, ist der Knopf ausgeblendet. Der Platz rechts bleibt leer, damit die übrigen Einträge nicht springen.

### D10 Platz bei 1024 × 768 und „Sehr groß“

Die Taskleiste wird `flex-wrap: nowrap`. Der Aufgabeneintrag bekommt `flex: 1 1 auto; min-width: 4.5rem` und für den Text `text-overflow: ellipsis`. Alle anderen Einträge sind `flex: none`. Die Fensterknöpfe stehen in einem eigenen Bereich, der bei sehr vielen Fenstern horizontal scrollt. Der zugängliche Name des Aufgabeneintrags enthält immer den vollständigen Text.

### D11 Erfolgs-Effekt vereinheitlicht

`hack` und `net.hack` im Terminal bekommen ebenfalls `glow3`. Die Klasse `glow` mit `infinite` fällt weg, sofern sie sonst nirgends gebraucht wird. Der Test prüft, dass `styles.css` kein `infinite` an Hervorhebungs- oder Erfolgsklassen hat. Ausnahmen sind `.typing`, `.glitch` des Startbildschirms und die Hintergründe, die in eigenen Specs geregelt sind.

### D12 Ansagen

Die Aufgabe wechselt mit einer Ansage „Neue Aufgabe: …“ in der bestehenden Live-Region (`Announcer`), aber nicht beim ersten Rendern und nicht nach dem Laden. Während ein Overlay offen ist, wartet die Ansage. Die Zahlen werden nicht angesagt, sie stehen im Namen des Symbols. Neue Nachrichten meldet schon die bisherige Ansage, sonst gäbe es eine doppelte Meldung.

### D13 Gelesen-Zustand im Chat: „gesehen im vorderen Fenster“ (Empfehlung F4)

Eine Nachricht gilt als gelesen, wenn drei Bedingungen zugleich erfüllt sind:
- Ihre Blase ist fertig getippt, sie steht also in `shown`.
- Sie liegt mindestens zur Hälfte im sichtbaren Bereich von `.conv-body` (`IntersectionObserver`, Schwelle 0.5).
- Das Chat-Fenster ist vorn (`active`) bzw. am Smartphone die Unterhaltung offen.

Weil Nachrichten nur hinten angehängt werden und der Chat ans Ende scrollt, reicht als Zustand der Index (`readUpTo`). `ConvView` meldet `readConv(conv, n)` mit n = Index der letzten gesehenen Nachricht + 1. Der Reducer nimmt nur das Maximum, sodass der Wert nie zurückfällt. Ohne `IntersectionObserver` (jsdom, alte Browser) gilt als Rückfall „fertig getippt und Fenster vorn“.

Leuchten im Chat: Eine Blase bekommt `attn` genau dann, wenn sie bei diesem Rendern von ungelesen auf gelesen wechselt. Die Klasse bleibt nur für die Dauer der drei Pulse (≈ 4,2 s) und wird dann entfernt. Mit Effekte aus oder „Bewegung reduzieren“ bleibt ein statischer Rahmen, bis die Unterhaltung verlassen wird oder eine neue Nachricht kommt. So verschwinden Hinweise nicht unbemerkt. `useSeen` und `SeenProvider` fallen weg.

- *Warum nicht „gelesen beim Öffnen“:* Dabei zählen Nachrichten, die hinter dem Terminal ankommen, als gelesen. Dann fehlen Zahl und Leuchten genau in den Fällen L1 bis L3.
- *Warum nicht „gelesen beim Schließen“:* Das ist die heutige Logik und die Ursache von Befund 6.

### D14 Fragen an Nyx: feste Antworten, keine Speicherung (Empfehlung F5)

- **Ort:** ein Eingabefeld unter `.conv-body`, nur in der Unterhaltung `nyx`, also im NEON-Chat am Desktop und in der NEON-App am Smartphone. Dazu ein `<label>`, der Hinweis zu persönlichen Daten per `aria-describedby`, `maxLength=200`, Enter sendet.
- **Logik:** reine Funktion `answerFor(input, state, style)` in `src/logic/ask.ts`. Die Reihenfolge ist fest, die erste Kategorie, die passt, gewinnt:
  1. persönliche Daten (`\d[\d\s/-]{3,}\d` mit mindestens fünf Ziffern, `@`, Wortliste),
  2. Treffen, Telefon, Foto, Alter von Nyx,
  3. Grüße,
  4. Dank,
  5. „Wer bist du?“,
  6. alles andere → Stand.

  Die Eingabe wird vor dem Vergleich klein geschrieben, Umlaute werden vereinheitlicht, Wortgrenzen beachtet. Schlüsselwörter und Antworten stehen in `src/content/de/ask.ts`, mit den Varianten user, admin und root.
- **Stand-Antwort:** baut auf `currentTask(state)` aus D1 auf. Im Stil user lautet sie etwa: „Gerade geht es darum: {task} Wenn du feststeckst, drück unten rechts auf ‚Hilfe‘.“, in admin ebenso knapper, in root nur „{task}“. Optional gibt es je Beat einen eigenen Zusatz `ask.<beatId>`, etwa an Grenzen: „Oben im Chat wartet die Frage, da gibt es nichts zu erraten.“. Lösungen gibt es nie. Der Hinweis-Pfad mit seinen drei Stufen bleibt der einzige Weg zu Tipps.
- **Darstellung:** Fragen und Antworten liegen in lokalem React-Zustand von `ConvView` (`asked: Array<{ id, answerKey, vars }>`), nicht im `GameState`. Sichtbar sind ein Platzhalter „Du hast Nyx etwas gefragt.“ als eigene Blase und Nyx' Antwort mit kurzer Tipp-Animation. Beim Verlassen der Unterhaltung wird beides verworfen. Der Freitext selbst wird nach der Auswertung nicht aufbewahrt. Nur der Antwortschlüssel und die Variablen aus dem Spielstand bleiben.
- **Keine Wirkung:** Es gibt keinen Dispatch an den Reducer. Damit kann die Eingabe weder speichern noch den Fortschritt ändern. Ein Test vergleicht den Spielstand vor und nach zehn Fragen.
- **Sicherheit:** Text wird nur als React-Kindknoten gerendert. Ein Test durchsucht `src/` auf `dangerouslySetInnerHTML`.
- **Live-Region:** `.conv-body` ist schon `aria-live="polite"`, die Antwort wird dort einmal angesagt.
- *Alternative:* den eigenen Text sichtbar lassen, solange die Unterhaltung offen ist (F5 B). Verworfen als Empfehlung, weil ein Kind, das trotz Hinweis eine Adresse tippt, sie dann groß im Chat stehen sieht, als hätte Nyx sie „bekommen“. Auch das Vorbild spricht dagegen: Login-Versuche speichert das Spiel nur als Kategorie und ohne Klartext (ENTSCHEIDUNGEN, Zusatz R6).
- *Alternative:* Antworten als echte Nachrichten im Spielstand speichern. Verworfen, weil das Zahl und Gelesen-Zustand verfälschen würde und den Spielstand wachsen ließe.

### D15 Schutz vor Grooming-Mustern in den Antworten

Die Antworttexte stehen unter denselben Regeln wie Nyx' Story-Texte:
- keine Fragen nach persönlichen Daten,
- keine Geheimhaltung,
- kein „nur wir zwei“.

Zur Kategorie „persönliche Daten“ antwortet Nyx etwa so: „Danke, dass du mir schreibst! Echte Namen, Adressen, Nummern oder Passwörter gehören in keinen Chat, auch nicht zu mir. Das steht so im Kodex. Wenn dich etwas beschäftigt, sprich mit einer erwachsenen Person, der du vertraust.“ Die eingegebenen Daten wiederholt Nyx nie.

Zur Kategorie „Treffen/Telefon/Foto/Alter“ antwortet Nyx etwa: „NEON und ich sind erfunden, ich bin eine Figur in diesem Spiel. Treffen oder Telefonieren gibt es nicht. Wenn dich jemand im echten Netz darum bittet, erzähl es einer erwachsenen Person, der du vertraust.“ Das passt zu E1 (ausdrücklich fiktiv) und E8 (keine Altersangaben).

Ein Inhaltstest prüft alle `ask.*`-Texte:
- kein „?“ in Verbindung mit Name, Alter, Wohnort, Schule, Nummer, Foto oder Treffen,
- keine Wörter wie „geheim“, „unter uns“, „falsch“, „verboten“ oder „böse“.

Das Didaktik- und Jugendschutz-Review prüft die Texte vor dem Merge.

### D16 Eigenes vs. fremdes Gerät (Empfehlung F6)

**Schnittstelle zum Change `add-anmeldung-fremde-geraete`:** Die UI fragt den Spielstand nie direkt ab, sondern nur über einen Selektor in `src/logic/device.ts`:

```ts
type Device = { kind: 'own' } | { kind: 'remote'; host: HostId };
function currentDevice(state: GameState): Device; // heute: state.remote ? remote(host) : own
const REMOTE_APPS: readonly AppId[] = ['terminal', 'dateien', 'netzkarte', 'kryptolabor'];
```

- Heute leitet sich `currentDevice` allein aus `state.remote` ab. `state.net` und `state.crypto` hängen am Rechner in `state.remote` und brauchen keine eigene Prüfung.
- Der Anmelde-Change darf ändern, *wann* `state.remote` gesetzt oder geleert wird (Login, Abmelden am Missionsende), und darf `Device` um Zwischenzustände erweitern, etwa `{ kind: 'connecting', host }`. Solange es `own` und `remote` gibt, bleibt die Anzeige korrekt. Für neue Zustände ergänzt er Text und Darstellung in `ui.ts`.
- Bekannte Eigenheit heute: Es gibt keinen Effekt zum Trennen, also bleibt `state.remote` nach dem Ende von Mission 2 auf `ag-pc`, bis Mission 3 `kiste-pc` verbindet. Die Anzeige zeigt das ehrlich an. Ob die Verbindung am Missionsende endet, entscheidet der Anmelde-Change.
- Kein neues Speicherfeld und keine Auswirkung auf Spielstand v10.

**Darstellung:**
- **Taskleiste:** eine Geräte-Kennung direkt hinter dem Namen, also „nova@neon · 💻 Dein Notebook“ bzw. „⇄ Verbunden mit ag-pc (Fernwartung)“, gekürzt auf „⇄ ag-pc“. Sie ist reine Anzeige, kein Knopf. Gekürzt wird nach dem Aufgabentext (D10).
- **Fenster der `REMOTE_APPS` bei Verbindung:** Die Klasse `.window.remote` setzt Titelleiste und Rahmen in `--c-remote`, den Rahmen doppelt statt einfach, und hängt an den Titel „– auf ag-pc“ (auch im zugänglichen Namen). Die Systemanzeige bekommt denselben Akzent.
- **Terminal:** Der Rechnername im Prompt steht in `--c-remote`. Die Zeile „Verbunden mit …“ beim Wechsel gibt es schon.
- **Farbe:** neues Token `--c-remote`, zum Beispiel ein Bernstein- bzw. Orangeton, deutlich verschieden von `--c-attn`, `--c-warn` und `--c-danger`. Den genauen Wert legt UX fest, `theme.test.ts` prüft Kontrast und Abstand zu den anderen Akzenten.
- **Ansage:** Bei jedem Wechsel von `currentDevice` sagt der `Announcer` einmal „Verbunden mit … (Fernwartung)“ bzw. „Zurück auf deinem Notebook“ an, nicht beim Laden.
- **Hinweissystem:** Der Geräte-Akzent ist ein Zustand und keine Aufforderung. Deshalb leuchtet er nie und zählt nicht für die Vorrang-Regel (D4). In D5 ist er als eigene Zeile eingetragen.
- *Warum nicht der ganze Desktop eingefärbt:* Mail (samt Bericht) und Chat laufen weiter auf dem eigenen Notebook. Gerade der Unterschied „Terminal ist fremd, Mail ist meins“ soll sichtbar sein.
- *Warum das Kryptolabor als Fern-App:* Es arbeitet auf der Übergabe des kiste-pc, nicht auf eigenen Dateien.

### D17 Bericht in der Mail-App (Entscheidung F7 = B)

**Ausgangslage:**
- Die App `bericht` (`BerichtApp`, Symbol 📝) hält die Auswahl nur im lokalen Zustand.
- Gespeichert wird allein das Flag `def.sentEvent` (`report.sent`, `report.sent:ag|kiste|botschaften`).
- Die Antwort steht nach dem Senden als Blase im Bericht-Fenster (`def.reply`, `def.replyFrom`).
- Vorbelegte Punkte (`kind: 'ok'` mit `flag`) lassen sich abwählen. Der gesendete Inhalt lässt sich also nicht verlässlich aus den Flags ableiten.
- Vier Beats schalten `bericht` frei (`m10-report`, `m2-bericht`, `m3-bericht`, `m4-bericht`); ab M2 ist das wirkungslos, weil `unlockApp` idempotent ist (L5).

**Entscheidung:** Das Formular wandert in die Mail-App. Die App `bericht` entfällt: kein Desktop-Symbol, kein Fensterknopf, kein Eintrag in `TIP_TARGET`/`TIP_TARGETS`, keine App-ID mehr in `AppId` und `APPS`.

**Mail-App, drei Bereiche:**

```
┌ Mail ───────────────────────────────────────────────────┐
│ [ Posteingang (1) ] [ Gesendet ] [ Bericht verfassen Neu ] │
│ ─────────────────────────────────────────────────────── │
│ An: Frau Demir (Leitung der Schülerzeitungs-AG)          │
│ Betreff: Bericht zum AG-Laptop                           │
│ Was hast du gefunden?   ☑ Getarnter Prozess …            │
│ Was empfiehlst du der AG?  ☐ …                           │
│                                   [ Bericht senden ]     │
└─────────────────────────────────────────────────────────┘
```

- Reiter `own` (und `kiste` in M3, wie heute), `sent` („Gesendet“) und `compose` („Bericht verfassen“). Die Zahl steht nur am Posteingang.
- `compose` erscheint, solange ein Formular aktiv ist (Flag `report.def:<id>` der laufenden Mission), und zeigt nach dem Senden `def.done` und den Check. Die bisherige `BerichtApp` wird zur Komponente `ReportCompose` in `src/ui/apps/mail/ReportCompose.tsx`; Logik, Rückmeldungen und Tests bleiben, nur der Rahmen ändert sich.
- *Erstes Öffnen:* Ist das aktive Formular noch nicht angesehen (kein Flag `report.opened:<id>`), öffnet die Mail-App auf `compose` und setzt das Flag. Sonst gilt der zuletzt gewählte Reiter (React-Zustand wie bisher). Damit landet ein Kind, das dem Glow oder dem Tipp folgt, direkt im Formular.
- *„Neu“:* Der `report`-Effekt nimmt `mail` wieder in `newApps` auf (Ersatz für Task 3.7 alt) und das Flag `report.opened:<id>` fehlt noch. Das Mail-Symbol trägt „Neu“ bis zum Öffnen, der Reiter bis zum Anzeigen. Es gibt keine Zahl, weil ein Formular keine ungelesene Mail ist.
- *Fokus und Glow:* `focus` der Bericht-Beats ist `mail` (D2-Tabelle). Tipps, die auf den Bericht zeigen, zielen auf `mail`. Das Hilfe-Panel nennt oben die Aufgabe mit „Bericht verfassen“ (Spec „Aufgabe im Hilfe-Panel“). Hilfe-Stufen, die einen Ort nennen, nennen die Mail-App.
- *Texte:* „Öffne „Bericht““ in `nyx.bericht`, `nyx.m2.bericht`, `nyx.m3.bericht` und `nyx.m4.bericht` wird zu „Öffne die Mail und dort „Bericht verfassen“.“ (+4 Wörter je Mission). Der Lesebudget-Test bestätigt ≤ 900 Wörter. „Im Bericht wartet noch ein kurzer Check“ bleibt, weil „Bericht“ dort das Dokument meint.
- *Direkteinstieg:* `appTexts` in `missionStart.ts` liefert die `bericht.*`-Texte künftig unter `mail`, und nur, wenn ein Formular aktiv ist. Die Startprofile (`missions.ts`) enthalten `bericht` nicht und bleiben unverändert.

**Zustand:** Neues Feld `sentReports: Array<{ id: ReportId; options: string[] }>` in Spielstand v10. Es enthält nur IDs aus `REPORTS`; `normalize` verwirft Unbekanntes und begrenzt die Länge mit `LIMITS.items`. Der Reducer bekommt eine Aktion `reportSent(id, options)`, die `ReportCompose` beim erfolgreichen Senden zusammen mit dem bisherigen `emit(def.sentEvent)` auslöst. Die Story hängt weiterhin am Flag. An Beats ändert sich nur, dass `unlockApp: 'bericht'` entfällt.

**Gesendete Mail:** Eine reine Funktion `sentReportMail(report, options, name)` setzt sie aus Bausteinen in `mails.ts` zusammen:
- `mail.sent.subject.<id>` (Betreff, auch im Kopf des Formulars),
- `mail.sent.greeting.<id>` (Anrede),
- je Abschnitt `legend` und die `label` der gewählten Optionen als Liste,
- `mail.sent.closing` mit `{name}`.

Empfänger:in ist `def.recipient`, bei Mission 1 (`recipient: null`) Nyx. Es gibt keinen Freitext, und Haltungs- und Ablenker-Optionen können nicht enthalten sein, weil Senden mit ihnen nicht gelingt.

**Antwort-Mail:** `def.reply` und `def.replyFrom` wandern als Mails `reply-ag`, `reply-kiste` und `reply-botschaften` nach `MAILS` (Betreff höchstens sechs Wörter, Text unverändert). Sie werden per `addMail` im `on`-Handler `report.sent:<id>` der Bericht-Beats ergänzt, ohne Aktionsknopf. Mission 1 bleibt bei Nyx' Chat-Antwort (`nyx.bericht.ok`). Die Bestätigungstexte bekommen den Zusatz „Die Antwort kommt per Mail.“ (vier Wörter).

**Gesendet:** Mails dort sind schreibgeschützt, ohne Zahl, „Neu“ und `attn`. `unreadMailCount` (Task 1.2) zählt nur `state.mails`.

**Migration v9 → v10:**
- *App-ID:* `bericht` wird aus `apps` und `newApps` entfernt. Stand `bericht` in `newApps`, kommt `mail` in `newApps`, und `report.opened:<id>` bleibt ungesetzt. Sonst wird `report.opened:<id>` für das aktive Formular gesetzt. Offene Fenster werden nicht gespeichert, ein offenes Bericht-Fenster ist also kein Thema. `normalize` verwirft `bericht` wie jede unbekannte App-ID, falls ein Stand ohne Migration hereinkommt (Export-Code).
- *Gesendete Berichte:* Für jeden Bericht mit gesetztem `sentEvent` wird die Vorbelegung übernommen: alle `required` sowie alle `ok`, deren `flag` gesetzt ist. Das entspricht genau dem, was das Formular beim Öffnen vorausgewählt hat. Eine Abweichung entsteht nur, wenn jemand einen vorbelegten Punkt abgewählt hat, und dann fehlt der Punkt nur im Rückblick. Die Antwort-Mail kommt nach `state.mails` und nach `readMails`.

**Direkteinstieg:** Die Startprofile setzen keine `report.sent*`-Flags früherer Missionen, nur `start.direct:mN`. Beim Direkteinstieg ist `sentReports` deshalb leer, und „Bericht verfassen“ fehlt bis zum Bericht-Beat. Bei der Migration werden Berichte von Missionen vor `start.direct:mN` ausdrücklich ausgelassen. Ein Test prüft für jede Mission der Auswahl, dass „Gesendet“ leer ist und keine Antwort früherer Missionen im Posteingang steht.

**Lesebudget:** Die Antwort-Mails übernehmen den schon gezählten Antworttext. Neu gezählt werden die Betreffzeilen und die vier Wörter je Hinweis auf „Bericht verfassen“. Die gesendete Mail ist Rückblick und kein Pflicht-Lesetext, ihre Beschriftungen wurden im Formular schon gelesen.

**Berührung mit `add-neon-optik`:** Dort entfällt das Symbol `bericht`. `AppIcon` (D20) kennt keine App-ID `bericht`, und das Icon-Set braucht kein Bericht-Symbol. Ein Symbol für den Reiter „Bericht verfassen“ ist kein App-Symbol und bleibt Sache von `add-neon-optik`, falls gewünscht.

- *Warum Umzug statt eigener App:* Entschieden in F7. Auftrag, Bericht und Antwort liegen an einem Ort, und es gibt ein Symbol weniger, das um Aufmerksamkeit konkurriert.
- *Warum nicht aus Flags ableiten:* Vorbelegte Punkte lassen sich abwählen (siehe oben), und das Ziel ist, genau das Gesendete wiederzufinden.

### D18 Pinnwand nach Missionen gruppiert

**Ausgangslage:** `state.clues` ist eine geordnete Liste von IDs, ohne Zeitpunkt und ohne Beat. `ClueDef` in `clues.ts` kennt keine Mission. Jede Karte ist aber inhaltlich an genau eine Mission gebunden: Mikas Profil gehört zu M1, ag-pc zu M2, Netz der Kiste zu M3, Übergabe und Telefonat zu M4. Der Prolog hat keine Karten. Die Startprofile der Missionsauswahl enthalten keine Karten.

**Zuordnung:** Fest im Inhalt, über ein neues Pflichtfeld `mission: MissionId` an jeder `ClueDef`. Ein Inhaltstest prüft, dass jede Karte eine Mission hat und dass jeder `clue`-Effekt in `story.ts` nur Karten seiner eigenen Mission anlegt.
- *Warum nicht aus dem Beat beim Anheften:* Dafür müsste der Spielstand je Karte den Beat speichern (Migration ohne Daten für alte Stände). Das Ergebnis wäre dasselbe, weil eine Karte nur in ihrer Mission sammelbar ist.

**Darstellung:**
- Je Gruppe ein natives `<details>`/`<summary>`. Tastatur, Zustand für Screenreader und Enter/Leertaste gibt es damit ohne eigene Logik.
- Die Überschrift lautet „Mission 2 (4)“, mit neuen Karten „Mission 2 (4) · Neu“; der zugängliche Name ist entsprechend.
- Die Missionstitel kommen aus `mission.mN.title` (Kurzform ohne Untertitel).
- Gruppen ohne Karten entfallen, außer der aktuellen Mission (`currentMission` aus D1). Der Baukasten und das Versuchsprotokoll bleiben unter den Gruppen, unverändert.

**Zuklapp-Zustand: nur im Komponenten-Zustand, nicht gespeichert.**
- Beim Öffnen gilt immer: aktuelle Mission auf, alle anderen zu.
- Diese Regel ist fast immer, was man braucht. Neue Karten entstehen nur in der aktuellen Mission, und frühere Gruppen schaut man nur gelegentlich an.
- Speichern in den Einstellungen würde ein Feld je Mission und Spielstand-Logik für reine Ansichtssache bedeuten. Nach einem Missionswechsel wäre der gespeicherte Zustand außerdem eher falsch (alte Mission offen, neue zu).

**Neu-Zustand:**
- Gespeichert wird `cluesSeen: number` (Spielstand v10), die Zahl der gesehenen Karten. `state.clues` wächst nur hinten, deshalb reicht der Index wie bei `readUpTo` (D6).
- Gesehen heißt: Die Pinnwand ist vorn, und die Karte liegt in einer aufgeklappten Gruppe. Dieselbe Sichtbarkeitslogik wie im Chat (D13); ohne Observer gilt „Pinnwand vorn und Gruppe auf“.
- Leuchten nur beim Übergang, höchstens drei Pulse.
- Das Pinnwand-Symbol trägt „Neu“, solange `cluesSeen < clues.length`, ohne Leuchten und ohne Zahl. Das ist dieselbe Regel wie beim Handbuch (L6), und eine Zahl bleibt Nachrichten vorbehalten (D5).
- Die Migration setzt `cluesSeen = clues.length`.

**Direkteinstieg:** Die Startprofile haben keine Karten, also gibt es nur die Gruppe der gewählten Mission. Ein Test über `MISSIONS` sichert das ab, auch für künftige Startprofile.

### D19 Lesbarer Chat: Personen, Spielzeit, Missionsabschnitte (Empfehlungen F8–F10)

**Ausgangslage:**
- Über jeder Nachricht steht nur der Name (`.msg-from`), Farbe Cyan, Raptor Magenta.
- `ChatMessage` speichert `conv`, `textId`, `from` und ggf. `choices` bzw. `link`, aber keinen Zeitpunkt und keinen Beat.
- Der Hackername liegt in `state.name`, die Darstellung in `state.settings` (Teil von Spielstand und Export).

**Figuren (`src/content/de/people.ts`, neu):**
- Je Figur ein Eintrag `{ avatar: AvatarId, color: ColorToken }`.
- Avatare sind kleine Inline-SVG-Symbole (Raute für Nyx, Zacken für Raptor, Pixelquadrat für Pixel, Kreis mit Schlüsselbart für Kiwi, Initialen für Ayla und die Erwachsenen), 1,5 rem, `aria-hidden`.
- Farben als Tokens `--c-p-nyx`, `--c-p-raptor` und so weiter.
- Die Palette wählt UX. `theme.test.ts` prüft: Kontrast ≥ 4,5:1 auf `--c-panel` und `--c-panel2`, paarweiser Farbabstand ΔE ≥ 15 auch nach Simulation von Protanopie, Deuteranopie und Tritanopie (Brettel/Viénot-Matrizen im Test) und Abstand zu `--c-attn`, `--c-warn`, `--c-danger` und `--c-remote`.
- Das Fake-Konto nutzt bewusst Nyx' Avatar und Farbe (didaktisch: Bilder beweisen nichts, der Prüfcode schon). Der vorhandene Text `nyx.fake.intervene` nennt schon den Prüfcode als Unterschied, deshalb kommt kein neuer Text dazu.

**Gruppierung:**
- Aufeinanderfolgende Nachrichten mit gleichem `from` (eigene Wahl-Antworten als „ich“) bilden eine Gruppe mit einem Kopf (Avatar und Name). Ein Trenner (Zeit oder Mission) beginnt eine neue Gruppe.
- Für Screenreader trägt jede Blase den Namen als `sr-only`-Präfix.

**Kopfzeile:**
- Statt des Links „Profil ▼“ steht dort dauerhaft eine Reihe der Avatare mit Namen der Teilnehmenden.
- Aufgeklappt zeigt sie zu jeder NEON-Figur Prüfcode und „Auf der Teamseite prüfen“ (`openBrowserPage('neon-team')`). Damit wird der Prüfweg aus dem Prolog sichtbarer als bisher.

**Beat einer Nachricht:**
- Eine reine Funktion `beatOfMessage(textId)` baut beim Start eine Tabelle aus `BEATS` (alle `message`-Effekte in `enter` und `on`).
- Ein Inhaltstest stellt sicher, dass jede `textId` in genau einem Beat vorkommt. Wo eine `textId` heute in zwei Beats steht, bekommt sie einen eigenen Schlüssel.
- Daraus folgen Mission (über `MISSIONS`) und Spielzeit. Es gibt kein neues Speicherfeld und keine Migration. Alte Stände bekommen Trenner und Zeiten automatisch.

**Spielzeit (Empfehlung F8 A):**
- Neues Beat-Feld `time: { day: number; at: 'hh:mm' }` in `story.ts`.
- Grobe Story-Logik: Prolog Tag 1 abends, M1 Tag 2 nachmittags, M2 Tag 3 nach der Schule, M3 Tag 5 nachmittags, M4 Tag 7 nachmittags. Innerhalb einer Mission steigen die Minuten.
- Die Trennzeile erscheint, wenn sich `day` oder `at` zwischen zwei Nachrichten ändert. `aria-hidden` ist nicht nötig, sie ist kurzer Text.
- Antworten auf eingetippte Fragen (D14) bekommen keine Zeit, sie liegen außerhalb des Verlaufs.
- *Warum Spieltag mit Uhrzeit:* Das ist das Muster echter Messenger und braucht kaum Platz. „Tag 3“ ordnet ohne Wochentage ein, die mit Story-Details wie „langsam seit Dienstag“ kollidieren könnten. Relative Trenner („Später am Nachmittag“) müssten für jeden Abschnitt neu geschrieben und lektoriert werden.

**Missionsabschnitte (Empfehlung F10 A):**
- Je Mission ein `<details>` mit `<summary>` als Überschrift (`<h3>` in der Summary) „Mission 3 · Wege durchs Netz (12)“.
- Es gilt dieselbe Komponente `MissionGroup` wie auf der Pinnwand (D18): aktuelle Mission offen, frühere zu, nicht gespeichert.
- Eine offene Wahl liegt immer in der aktuellen Mission, kann also nie zugeklappt sein. Ein Test prüft das trotzdem.
- Zugeklappte Abschnitte gelten als gelesen, denn nur die aktuelle Mission bekommt neue Nachrichten (D13).

**Eigener Avatar und eigene Farbe (Empfehlung F9 A):**
- Neue Einstellungen `avatar: PlayerAvatarId` (acht Symbole plus `initial`) und `color: PlayerColorId` (sechs Farben, disjunkt zu den Figurenfarben).
- Die Auswahl ist eine Radiogruppe mit Pfeiltasten im `NameForm` (Prolog und Direkteinstieg), vorausgewählt `initial` und die Standardfarbe. Dazu gibt es einen Abschnitt in den Einstellungen.
- Die Initiale ist der erste Buchstabe des Hackernamens, es gibt keine eigene Eingabe.
- *Warum in den Einstellungen und nicht neben `name`:* Es ist Darstellung, jederzeit änderbar, und die Einstellungen sind schon Teil von Spielstand und Export. `normalize` ersetzt unbekannte IDs durch den Standard. Die Migration v9 → v10 setzt den Standard.

**Barrierefreiheit:** Die Auswahl hat sichtbare Namen („Blitz“, „Welle“ …), und Farben werden mit Namen angesagt.

### D20 Zonen der Taskleiste: Anzeige, Werkzeug, Fenster

Heute stehen Name, Rang-Knopf und Fensterknöpfe gleich aussehend in einer Reihe (`.taskbar-user`, `.rank-btn`, `.btn small`). Der Rang wirkt wie ein Fenster. Die Leiste bekommt deshalb vier Zonen, getrennt durch eine 1 px Linie in `--c-line` mit 0,5 rem Abstand (CSS-Rand an der Zone, `aria-hidden`, kein eigenes Element):

```
┌──────────────────────────────┬─────────────────────┬──────────────────────────┬──────────────┐
│ nova@neon · 💻 Dein Notebook │ ┌ M2 · Frag im Chat…┐│ ▐✉ Mail ▌ ▐💬 Chat ▌     │ ┌⚙┐ ┌💡 Hilfe┐│
│ Rang Script-Kid              │ └───────────────────┘│           ▔▔▔▔▔▔ (vorn)  │ └─┘ └───────┘│
└──────────────────────────────┴─────────────────────┴──────────────────────────┴──────────────┘
  Identität: Anzeigen            Aufgabe: Werkzeug      Fenster: Knöpfe             System: Werkzeuge
```

| Art | Einträge | Aussehen | Rolle |
|---|---|---|---|
| Anzeige `.taskbar-status` | Name, Geräte-Kennung, Rang | flach, kein Rahmen, keine Fläche; Beschriftung in `--c-muted`, Wert in Textfarbe | Text; der Rang bleibt ein `button` (öffnet die Rangübersicht) mit gepunkteter Unterstreichung und Fokusrahmen |
| Werkzeug `.taskbar-tool` | Aufgabe, Hilfe, Einstellungen | Rahmen 1 px, keine Fläche | `button` mit `aria-expanded` bzw. `aria-haspopup="dialog"` |
| Fenster `.taskbar-win` | offene Fenster | Fläche `--c-panel-2`, Rahmen 1 px, Symbolplatz 1,2 rem links | `button` in `nav` „Offene Fenster“; vorderes Fenster mit `aria-current="true"` |

- *Warum `aria-current` statt `aria-pressed`:* Ein Fensterknopf schaltet nichts ein und aus. Er holt ein Fenster nach vorn, und genau eines ist das aktuelle. `aria-pressed` würde Screenreadern einen Umschalter melden, den man wieder „lösen“ könnte. `aria-current="true"` beschreibt „das aktuelle von mehreren“.
- *Markierung ohne Farbe:* Das vordere Fenster hat einen 3-px-Balken an der Unterkante in `--c-cyan`, fette Schrift und `aria-current`. Kein Leuchten und keine Animation; das Leuchten bleibt dem Tipp vorbehalten (D4, D5).
- *Einstellungen in die System-Zone:* Der Zahnrad-Knopf `SettingsButton` sitzt heute fest oben rechts. Auf dem Desktop rendert er per Portal in `.taskbar-system`, wie die Hilfe (D9); am Smartphone und auf dem Startbildschirm bleibt er, wo er ist. Er bleibt ein Werkzeugknopf mit sichtbarem Zahnrad und zugänglichem Namen „Einstellungen öffnen“.
- *Leere Fensterzone:* Die Fensterzone hat `flex: 1 1 0` und `min-width: 0`, die Aufgabe `flex: 0 1 auto`. Damit bleibt die System-Zone rechts stehen, auch ohne offene Fenster. Bei vielen Fenstern scrollt nur die Fensterzone (D10).
- *Reihenfolge beim Kürzen (D10):* zuerst der Aufgabentext, dann die Geräte-Kennung, dann die Beschriftungen der Fensterknöpfe bis auf das Symbol (der zugängliche Name bleibt vollständig, `title` zeigt ihn). Name, Rang, Hilfe und Einstellungen werden nie gekürzt.

**Berührung mit `add-neon-optik`:** Der separate Change liefert das neue Icon-Set, die Symbole in Fenstertiteln und Taskleisten-Knöpfen und den Abstand des Notebook-Rahmens. Dieser Change legt nur die Schnittstelle fest: eine Komponente `AppIcon({ app: AppId })` in `src/ui/AppIcon.tsx`, die ein dekoratives Element (`aria-hidden`) mit fester Breite von 1,2 rem liefert. Bis `add-neon-optik` kommt, gibt sie das heutige Symbol der App aus der Desktop-Liste zurück. Eine App-ID `bericht` gibt es nicht mehr (D17), `add-neon-optik` braucht dafür kein Symbol. Die Taskleiste nutzt nur `AppIcon`; welches Symbol erscheint, entscheidet allein `add-neon-optik`. Beide Changes fassen `Desktop.tsx` und `styles.css` an. Wer zuerst merged, legt `AppIcon` an, der andere übernimmt sie. Der Rahmenabstand gehört nicht zu den Platz-Tests hier (6.5). Sie messen innerhalb der Taskleiste und bleiben bei geändertem Rahmen gültig.

## Risks / Trade-offs

- [Tests prüfen bisher „jede neue App leuchtet“ und „✉“] → Diese Tests werden bewusst auf die Vorrang-Regel umgestellt (Tasks 3.x). Ein generischer Test prüft für jeden Beat „höchstens ein `attn` unter `.desktop-icons`“.
- [Aufgabentexte könnten spoilern] → Zeichengrenze, eine Spoiler-Liste im Test (verbotene Wörter je Beat, z. B. Passwort, Pfade, `kamera`, Verschiebung, Schlüssel) und Lektorat-Durchsicht.
- [Die Migration rät die Zahl (1)] → Die Zahl ist höchstens zu niedrig, nie zu hoch, und nach dem ersten Öffnen stimmt sie.
- [Die Taskleiste wird bei „Sehr groß“ eng] → D10, Test bei 1024 × 768 im Notebook-Rahmen und ein Browser-Check vor dem Merge.
- [Ein Tipp an der Grenze nimmt Spannung] → Der Tipp nennt nur den Ort („im Chat wartet eine Frage“), nicht den Inhalt der Wahl.
- [Kein Leuchten, wenn Fokus-App schon offen ist] → Gewollt: Das offene Fenster ist der Ort, und die Aufgabenanzeige sagt, was zu tun ist.
- [Schlüsselwörter erkennen persönliche Daten nicht immer] → Der Hinweis steht dauerhaft am Feld, es wird nichts gespeichert und nichts gesendet. Ein Fehlalarm (z. B. „Schule“ für die Schülerzeitungs-AG) ist harmlos, weil die Antwort freundlich bleibt. Die Erkennung ist eine Hilfe, kein Filter.
- [Kinder erwarten echte Gespräche] → Die Antworten sind kurz und ehrlich, und bei Unbekanntem nennt Nyx den Stand. Die „Wer bist du?“-Antwort sagt, dass Nyx eine Figur im Spiel ist.
- [`IntersectionObserver` in jsdom] → Es gibt einen Rückfall nach D13. Die Sichtbarkeit wird in Tests per Mock geprüft und im Browser-Check bestätigt.
- [Portal-Platz fehlt bei schnellem Szenenwechsel] → Rückfall auf die feste Position (D9). Ein Test für den Szenenwechsel Smartphone → Desktop.

## Migration Plan

1. Engine: Lesestand, v10, Migration, Fixture, zuerst die Tests.
2. Vorrang-Regel und Zähler.
3. Aufgabenanzeige und Inhalte.
4. Tipps an Chat-Wahlen, Grenz-Hilfen.
5. Taskleiste und Hilfe-Knopf, CSS.
6. Browser-Check (Prolog, M2-Grenze, M4-Grenze, 1024 × 768 „Sehr groß“, Neuladen).

Die Gruppen 7 bis 12 der Tasks (Gelesen-Zustand im Chat, Fragen an Nyx, Geräte-Anzeige, Bericht in der Mail-App, Pinnwand, lesbarer Chat) folgen nach Gruppe 1 und vor dem Browser-Check.

Zurückrollen: Ein v10-Stand lässt sich in einer älteren Version nicht laden. Das gilt wie bei jeder Erhöhung der Spielstand-Version, und es gibt bislang keine veröffentlichte Version.

## Open Questions

Keine. Die zehn Fragen in `docs/reviews/2026-12-13-plan-orientierung-fragen.md` sind am 2026-12-13 entschieden: jeweils die Empfehlung (A), außer F7 = (B), Bericht in der Mail-App (D17). Specs und Tasks setzen genau das um.
