import type { HintSteps, TextDef } from '../../../engine/types';

/** Texte: Mission 5 „Die Endlosschleife“ (Lesebudget admin ≤ 900 Wörter, Test in `mission5.content.test.ts`). */
export const M5_TEXTS = {
  'tip.m5.mail': 'Eine neue Mail! Schau in dein Postfach.',
  'tip.m5.labor': 'Neu: das Feed-Labor. Öffne es.',
  'tip.m5.chat': 'Raptor hat eine Idee. Schau in den Chat.',
  // ── Aufgaben ──
  'task.m5-protokoll': { user: 'Lies Mos Protokoll und beantworte die Frage.', admin: 'Finde heraus, was Mo festhält, ganz ohne Like.', root: 'Finde das Signal ohne Like.' },
  'task.m5-nachbau': { user: 'Stell die Regler, bis die ersten vier Plätze stimmen.', admin: 'Bau Swyps Regel nach, bis die ersten vier Plätze stimmen.', root: 'Bau Swyps Regel nach: fünf Plätze.' },
  'task.m5-schleife': { user: 'Lass den Feed drei Runden laufen.', admin: 'Lass den Feed drei Runden laufen und schau, was passiert.', root: 'Lass den Feed drei Runden laufen.' },
  'task.m5-umbau': { user: 'Bau einen Feed, der Mos Wünsche erfüllt.', admin: 'Bau einen Feed, der alle Wünsche von Mo erfüllt.', root: 'Bau einen Feed nach Mos Wünschen.' },
  'task.m5-serie': { user: 'Sag im Chat, was du der AG rätst.', admin: 'Überleg im Chat, was du der AG rätst.', root: 'Rate der AG etwas zur Serie.' },
  'task.m5-kasten': { user: 'Leg die Karten im Erklärkasten richtig.', admin: 'Leg den Erklärkasten für die Zeitung.', root: 'Leg den Erklärkasten.' },
  // ── Chat ──
  'nyx.m5.start': {
    user: 'Dein neues Werkzeug ist das Feed-Labor. Lies zuerst Mos Protokoll.',
    admin: 'Dein Werkzeug ist das neue Feed-Labor. Lies zuerst Mos Protokoll.',
    root: 'Dein Werkzeug ist das neue Feed-Labor. Das Protokoll liegt drin.',
  },
  'nyx.m5.nachbau': {
    user: 'Genau, Hängenbleiben reicht. Jetzt bau Swyps [[feeds-empfehlungen#algorithmus|Regel]] nach, im Handbuch steht, was ein Gewicht ist.',
    admin: 'Genau. Die App braucht kein Like, Hängenbleiben reicht. Jetzt bau Swyps [[feeds-empfehlungen#algorithmus|Regel]] nach, im Handbuch steht, was ein Gewicht ist.',
    root: 'Genau, Hängenbleiben reicht als Signal. Jetzt bau Swyps [[feeds-empfehlungen#algorithmus|Regel]] nach, alle vier Gewichte sind offen.',
  },
  'nyx.m5.schleife': {
    user: 'Geknackt: Hinschauen zählt am meisten, Aufreger auch viel! Lass den Feed ein paar Runden laufen.',
    admin: 'Geknackt! Hinschauen zählt stark, Aufreger auch, Folgen gar nicht. Lass den Feed ein paar Runden laufen.',
  },
  'raptor.m5.swyp': {
    user: 'Ich mag Swyp, da hab ich meinen ersten Skate-Trick gelernt! Aber dass Mos Feed so eng wird, hätte ich nicht gemerkt.',
    admin: 'Hey, ich mag Swyp! Da hab ich meinen ersten Skate-Trick gelernt. Aber dass Mos Feed so eng wird, hätte ich nicht gemerkt.',
  },
  'nyx.m5.umbau': {
    user: 'Das merkt kaum jemand, Raptor. Bau jetzt einen Feed, der für Mo arbeitet.',
    admin: 'Das merkt kaum jemand, Raptor. Der Feed ist auf Minuten gebaut. Bau jetzt einen, der für Mo arbeitet.',
  },
  'nyx.m5.serie': 'Stark! Die AG will deinen Feed auf ihrer Webseite nutzen.',
  'raptor.m5.serie': {
    user: 'Ich hab eine Idee: eine [[feeds-empfehlungen#serie|Serie]]! Wer jeden Tag kommt, sammelt Flammen.',
    admin: 'Ich hätte da eine Idee: eine [[feeds-empfehlungen#serie|Serie]]! Wer jeden Tag kommt, sammelt Flammen. Ist doch für eine gute Sache.',
    root: 'Ich hätte da eine Idee: eine [[feeds-empfehlungen#serie|Serie]]! Wer täglich kommt, sammelt Flammen, wer fehlt, fängt bei null an. Ist doch für eine gute Sache.',
  },
  'nyx.m5.frage': 'Was rätst du der AG?',
  'choice.m5-serie-an': 'Eine Serie einbauen',
  'choice.m5-serie-aus': 'Keine Serie, am Ende steht „Bis nächste Woche!“',
  'choice.m5-serie-wahl': 'Die AG abstimmen lassen',
  'nyx.m5.serie.an': {
    user: 'Gut, wir probieren es aus. Nach einer Woche fragen wir die Leser:innen.',
    admin: 'Gut, wir probieren es aus und fragen nach einer Woche die Leser:innen.',
  },
  'nyx.m5.serie.aus': 'Gut, wir probieren es ohne. Ein Ende ist auch eine Einladung.',
  'nyx.m5.serie.wahl': 'Gute Idee. Es ist ihre Seite, also entscheiden sie.',
  'nyx.m5.kasten': {
    user: 'Jetzt fehlt noch der Erklärkasten für die Zeitung. Du findest ihn im Feed-Labor.',
    admin: 'Fehlt noch der Erklärkasten für die Zeitung. Du findest ihn im Feed-Labor unter „Zeitungsseite“.',
  },
  // ── Freiwillige Terminal-Aufgabe, nur im Stil root (D18) ──
  'nyx.m5.log': 'Freiwillig, offen bis zur dritten Runde: Mos Freitag liegt als mo-freitag.log auf deinem Laptop. Wann hat Mo zum letzten Mal selbst etwas angetippt? Mit cat siehst du nicht alles, grep hilft.',
  'choice.m5-log-1703': '17:03 Uhr',
  'choice.m5-log-1720': '17:20 Uhr',
  'choice.m5-log-1745': '17:45 Uhr',
  'nyx.m5.log.ok': 'Stark gefiltert! Nach vier Minuten hat Mo nichts mehr ausgesucht. Die übrigen 20 Videos starteten von selbst.',
  'nyx.m5.log.nein': 'Noch nicht. In der dritten Spalte steht, wie ein Video gestartet ist.',
  // ── Feed-Labor: was vom Stil abhängt (Rest: `ui/m5.ts`) ──
  'lab.nachbau.auftrag': {
    user: 'Stell die Gewichte so ein, dass die ersten vier Plätze stimmen.',
    admin: 'Stell die Gewichte so ein, dass die ersten vier Plätze stimmen.',
    root: 'Stell die Gewichte so ein, dass die ersten fünf Plätze stimmen.',
  },
  'lab.alle': {
    user: 'Alle vier Plätze stimmen. So sortiert Swyp für Mo.',
    admin: 'Alle vier Plätze stimmen. So sortiert Swyp für Mo.',
    root: 'Alle fünf Plätze stimmen. So sortiert Swyp für Mo.',
  },
  'lab.geld': {
    user: 'Swyp kostet nichts. Geld kommt von der Werbung. Je länger Mo schaut, desto mehr Werbung.',
    admin: 'Swyp kostet kein Geld. Verkauft wird Aufmerksamkeit, an Firmen, die werben. Mo selbst ist keine Ware.',
    root: 'Swyp verkauft Werbeplätze: mehr Minuten, mehr Plätze. Verkauft wird Aufmerksamkeit, Mo selbst ist keine Ware.',
  },
  'lab.kasten.auftrag': {
    user: 'Leg die Karten in die richtige Reihenfolge. Anfang und Ende liegen schon. Eine Karte passt nicht.',
    admin: 'Leg die Karten in die richtige Reihenfolge. Eine Karte passt nicht.',
  },
  'lab.kasten.ok': {
    user: 'Stimmt. Mo ist nicht zu schwach. Profis bauen Feeds so, dass man bleibt.',
    admin: 'Stimmt. „Zu schwach“ gehört nicht hinein: An Feeds arbeiten Profis. Dass sie wirken, liegt nicht an Mo.',
    root: 'Stimmt. Mit Willenskraft hat das wenig zu tun: Ganze Teams testen, was Leute länger hält. Dass es wirkt, liegt nicht an Mo.',
  },
  // ── Abschluss (D12) ──
  'end.m5.title': 'Mission 5 geschafft',
  'end.m5.woche': 'Eine Woche später schreibt Lena aus der AG:',
  'lena.an': '„Viele kommen jeden Tag. Ich auch, aber nur, damit meine Serie nicht reißt. Wir bauen sie wieder aus.“',
  'lena.aus': '„Es kommen weniger Leute als gedacht, aber sie lesen bis zum Ende. Wir lassen es so.“',
  'lena.wahl': '„Wir haben abgestimmt: keine Serie. Zwei hätten sie gern gehabt. Wir reden nächsten Monat noch einmal.“',
  'end.m5.mappe': 'Deine Zeitungsseite liegt in der Auftragsmappe.',
  'end.m5.fragen': 'Zwei Fragen für jede App: Womit verdient sie Geld? Was macht mir das Aufhören schwer?',
  'end.m5.schluss': 'Der Feed hat kein Ende. Du darfst eins setzen.',
  'end.m5.folder': 'Du hast herausgefunden, wie ein Feed sortiert, und einen gebaut, der für Mo arbeitet.',
} as const satisfies Record<string, TextDef>;

/** Hinweise je Rätsel (D8): Die Werte der dritten Stufe lösen das Rätsel im jeweiligen Stil (`mission5.content.test.ts`). */
export const M5_HINTS = {
  'feed-protokoll': [
    'Lies im Handbuch unter „Wie ein Feed sortiert“, was die App sich merkt. Welche Spalte im Protokoll passt dazu?',
    'Such das Thema mit „sehr lang“ und 0 Likes.',
    'Es ist Zoff. Mo hat dort nichts geliket und blieb trotzdem am längsten hängen.',
  ],
  'feed-nachbau': [
    'Im Handbuch unter „Wie ein Feed sortiert“ steht, was ein Gewicht ist. Welches Signal war im Protokoll am stärksten?',
    'Oben stehen Zoff-Beiträge. Hinschauen zählt also stark. Dann schau, wo die sehr reißerischen Titel stehen.',
    {
      user: 'Stell Hinschauen auf stark und Aufreger auf mittel. Dann „Neu berechnen“.',
      admin: 'Hinschauen auf stark, Aufreger auf mittel, Like auf wenig. Folgen steht schon fest.',
      root: 'Hinschauen auf stark, Aufreger auf mittel, Like auf wenig, Folgen auf zählt nicht.',
    },
  ],
  'feed-umbau': [
    'Nimm dir einen Wunsch nach dem anderen vor. Welcher Regler gehört dazu?',
    { user: 'Folgen hoch, Hinschauen runter.', admin: 'Folgen hoch, Hinschauen runter. Aufreger braucht Mo nicht.' },
    {
      user: 'Folgen auf stark, Hinschauen auf wenig. Häkchen an bei „Ende nach zehn Karten“, Häkchen weg bei „Nächstes Video startet von selbst“. Dann „Umbau prüfen“.',
      admin: 'Folgen auf stark, Hinschauen auf wenig, Aufreger auf zählt nicht. Häkchen an bei „Ende nach zehn Karten“, Häkchen weg bei „Nächstes Video startet von selbst“.',
      root: 'Folgen auf stark, Hinschauen auf wenig, Like auf wenig, Aufreger auf zählt nicht. Häkchen an bei „Ende nach zehn Karten“, Häkchen weg bei „Nächstes Video startet von selbst“.',
    },
  ],
  'feed-kasten': [
    'Was passiert zuerst: Sieht Mo etwas, oder merkt sich die App etwas?',
    'Es geht mit Mo los und hört mit Geld auf. Eine Karte gibt Mo die Schuld, die bleibt draußen.',
    'Die Reihenfolge: Mo bleibt hängen. Die App merkt sich das. Sie zeigt mehr davon. Mo bleibt länger. Die App verdient mehr. „Zu schwach“ bleibt auf dem Stapel.',
  ],
} satisfies Record<string, HintSteps>;
