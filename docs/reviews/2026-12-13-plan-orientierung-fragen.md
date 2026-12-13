# Orientierung und Hinweise: Fragen an die Projektverantwortlichen

Diese Fragen gehören zum OpenSpec-Change `add-orientierung-und-hinweise` (Planungsstand 2026-12-13). Hier stehen nur Fragen zu Gestaltung und Spielgefühl, alles andere ist in `design.md` entschieden und begründet. Specs und Tasks setzen jeweils die Empfehlung um. Was sich bei einer anderen Antwort ändert, steht in `design.md` unter „Open Questions“.

## F1 Wo und wie wird die aktuelle Aufgabe angezeigt?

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

Heute leuchten ohne Tipp alle neuen, noch nie geöffneten Apps gleichzeitig, nach dem Neuladen z. B. Browser, Pinnwand und Dateien.

**Empfehlung: (A).**

- **(A) Immer höchstens ein Symbol, nach fester Reihenfolge.** Zuerst das Ziel des Tipps. Sonst Chat bzw. Mail, wenn dort Ungelesenes liegt. Sonst die neue App, in der die aktuelle Aufgabe spielt. Alle anderen neuen Apps tragen nur „Neu“. Der Blick geht immer an genau eine Stelle, erst „lesen“, dann „handeln“. Nachteil: Neue Apps, die gerade nicht dran sind, fallen weniger auf (sie haben weiterhin „Neu“).
- **(B) Wie heute: Jede neue App leuchtet, bis sie geöffnet wird.** Ungelesene Nachrichten leuchten zusätzlich. Man entdeckt alles Neue, aber nach Auftragsannahme und Neuladen leuchten drei bis vier Symbole, und keines sagt „hier geht's weiter“.
- **(C) Ohne Tipp leuchtet nichts.** Neue Apps haben nur „Neu“, Nachrichten nur die Zahl. Am ruhigsten, aber nach dem Wegklicken eines Tipps oder nach dem Neuladen fehlt jede Lenkung, und die Lücke aus dem Test (Grenze) wäre nur durch Tipps gedeckt.

## F3 Wie viel zeigt die Aufgabenanzeige im Stil root?

Im Stil root gibt es sonst weniger Hilfe (keine proaktiven Angebote, knappere Texte).

**Empfehlung: (A).**

- **(A) Kürzer, ohne App-Namen, außer bei Wahlen im Chat.** Zum Beispiel „Finde Frau Demirs Notizen.“ statt „… in ‚Dateien‘ oder im Terminal.“. An Grenzen steht der Chat immer dabei, weil man dort sonst stecken bleibt. Das passt zum Stil: Man weiß, was zu tun ist, und sucht sich den Weg selbst.
- **(B) Genauso wie im Stil admin.** Das ist einfacher zu schreiben und zu prüfen, aber root unterscheidet sich hier nicht.
- **(C) Nur die Mission („M2“), die Aufgabe erst nach Aufklappen.** Am wenigsten Hilfe, aber das Aufklappen ist dann fast immer nötig, und die Anzeige verliert ihren Zweck.
