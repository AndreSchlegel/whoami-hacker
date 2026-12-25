import type { HintSteps } from '../../../engine/types';

/** Texte: Mission 9 „Der Cheat“. */
export const M9_TEXTS = {
  'tip.m9.spiel': 'Neu auf deinem Laptop: Öffne „Dachkatze“.',
  'task.m9-post': 'Lies die neue Mail und nimm den Auftrag an.',
  'task.m9-spielen': 'Öffne „Dachkatze“ und spiel eine Runde bis zum Ausgang.',
  'task.m9-zettel': 'Ändere die Zahl auf dem Zettel und schick ihn ab.',
  'task.m9-wohin': 'Bau eine Prüfung ein. Wo gehört sie hin?',
  'task.m9-wohin.server': 'Im Spiel hilft die Prüfung nicht. Bau sie woanders ein.',
  'task.m9-grenze': 'Such eine Grenze für die Funken. Probier eine strenge und eine lockere.',
  'task.m9-nachspielen': 'Lass das Spiel die Züge mitschicken.',
  'task.m9-gegenprobe': 'Mach die Gegenprobe: Ändere dein Spiel und schick deine Runde ab.',
  'task.m9-lampen': 'Entscheide im Chat, was aus den Lampen wird.',

  'raptor.m9.start': 'Das Spiel ist von mir. Jeder Funke macht im Treff eine Lampe an. Spiel erst mal eine Runde.',
  'pixel.m9.folge': 'Hey, und meine 12 Lampen? Die hab ich echt gesammelt. Jetzt sieht sie keiner mehr.',
  'raptor.m9.zugeben': 'Mein Fehler. Mein Server glaubt jede Zahl. Hilf mir, eine Prüfung einzubauen.',
  'nyx.m9.zuege': 'Keine Grenze passt für alle. Was, wenn der Server gar nichts glauben muss?',
  'nyx.m9.grenze': 'Stark. Nur eins noch: Nachrechnen findet falsche Punkte. Es sieht nicht, wer gespielt hat, ein Mensch oder ein Programm.',
  'raptor.m9.lampen': 'Und was machen wir jetzt mit den Lampen im Treff?',
  'choice.m9-loeschen': 'Nur den falschen Eintrag löschen.',
  'choice.m9-neu': 'Alle fangen zusammen neu an.',
  'choice.m9-abstimmen': 'Die Kinder im Treff stimmen ab.',

  'end.m9.title': 'Mission 9 geschafft',
  'end.m9.recap': 'Du hast einen Server ausgetrickst, mit Erlaubnis. Dann hast du ihm das Nachrechnen beigebracht.',
  'end.m9.loeschen': 'Der falsche Eintrag ist weg. Die ehrlich gesammelten Lampen leuchten weiter.',
  'end.m9.neu': 'Im Treff haben alle zusammen neu angefangen. Pixel hat schon wieder drei Lampen.',
  'end.m9.abstimmen': 'Die Kinder haben abgestimmt: Der falsche Eintrag kommt weg, der Rest bleibt.',
  'end.m9.fragen.titel': 'Basteln oder Cheaten?',
  'end.m9.fragen': 'Wem gehört das Spiel? Wer spielt mit? Haben alle Ja gesagt?',
  'end.m9.werkstatt': 'Die „Dachkatze“ auf deinem Laptop gehört jetzt dir. In der Spielwerkstatt änderst du, was du willst.',
  'end.m9.folder': 'Du hast einem Server beigebracht, Punkte nachzurechnen.',
} as const;

export const M9_HINTS = {
  'm9-spielen': ['Halte die Pfeiltaste nach rechts. Hoch springt.', 'Vor der Mauer springen und dabei weiter nach rechts. Funken sind freiwillig.', 'Mit „Vorspielen lassen“ läuft eine fertige Runde. Das zählt genauso.'],
  'm9-zettel': ['Auf dem Zettel steht, wie viele Funken du gesammelt hast.', 'Schreib eine andere Zahl hinein.', 'Nimm zum Beispiel 40 und drück auf „Abschicken“.'],
  'm9-wohin': ['Wann wird die Zahl geändert: vor oder nach dem Spiel?', 'Der Zettel entsteht auf deinem Rechner. Dort kannst du alles ändern.', 'Bau die Prüfung auf dem Server ein.'],
  'm9-grenze': ['Schau dir an, welche Zettel ehrlich sind.', 'Probier eine Grenze unter 6 und eine ab 6.', 'Teste erst 5, dann 6. Beide machen einen Fehler.'],
  'm9-nachspielen': ['Zuerst den Schalter umlegen, dann die Gegenprobe.', 'Stell in deinem Spiel die Sprungkraft auf 4 und spiel eine Runde.', 'Mit Sprungkraft 4 auf „Vorspielen lassen“ drücken und dann die Runde abschicken.'],
  'm9-lampen': ['Hier gibt es kein Richtig oder Falsch.', 'Öffne den Chat und lies Raptors Frage.', 'Such dir eine der drei Antworten aus.'],
} satisfies Record<string, HintSteps>;
