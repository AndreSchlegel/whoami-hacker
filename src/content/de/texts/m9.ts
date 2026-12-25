import type { HintSteps } from '../../../engine/types';

/**
 * Texte: Mission 9 „Der Cheat“. Wenig Text für Kinder, die sonst wegklicken (Lesebudget: `mission9.content.test.ts`).
 * Die Texte `*.neu` stellen die Figuren vor und kommen nur beim Direkteinstieg. Der Zettel nimmt jede Zahl an, auch
 * kleine und negative: Kein Text behauptet deshalb, was danach an der Lichterkette zu sehen ist.
 */
export const M9_TEXTS = {
  'tip.m9.spiel': 'Neu auf deinem Laptop: Öffne „Dachkatze“.',

  'task.m9-post': { user: 'Öffne „Mail“, lies die Nachricht und nimm den Auftrag an.', admin: 'Lies die neue Mail und nimm den Auftrag an.', root: 'Mail lesen, Auftrag annehmen.' },
  'task.m9-spielen': { user: 'Öffne „Dachkatze“ und bring die Katze zum Ausgang.', admin: 'Spiel eine Runde „Dachkatze“ bis zum Ausgang.', root: '„Dachkatze“: eine Runde bis zum Ausgang.' },
  'task.m9-zettel': { user: 'Schreib eine falsche Zahl auf den Zettel und schick ihn ab.', admin: 'Fälsch den Zettel und schick ihn an den Server.', root: 'Zettel fälschen und abschicken.' },
  'task.m9-wohin': { user: 'Bau eine Prüfung ein: ins Spiel oder auf den Server.', admin: 'Bau eine Prüfung ein. Überleg, wo sie wirklich hilft.', root: 'Prüfung einbauen, und zwar am richtigen Ort.' },
  'task.m9-wohin.server': { user: 'Im Spiel hält die Prüfung nichts auf. Bau sie woanders ein.', admin: 'Im Spiel hält die Prüfung nichts auf. Bau sie woanders ein.', root: 'Im Spiel wirkt sie nicht. Anderer Ort.' },
  'task.m9-grenze': { user: 'Probier eine strenge und eine lockere Grenze aus.', admin: 'Such eine Grenze für die Funken. Teste streng und locker.', root: 'Grenze suchen: streng und locker testen.' },
  'task.m9-nachspielen': { user: 'Leg den Schalter um: Das Spiel soll die Züge mitschicken.', admin: 'Lass das Spiel die Züge mitschicken.', root: 'Züge mitschicken lassen.' },
  'task.m9-gegenprobe': { user: 'Lass die Katze höher springen und schick deine Runde ab.', admin: 'Mach die Gegenprobe: Ändere dein Spiel und schick eine Runde ab.', root: 'Gegenprobe: Spiel ändern, Runde schicken.' },
  'task.m9-lampen': { user: 'Öffne den Chat und such aus, was aus den Lampen wird.', admin: 'Entscheide im Chat, was aus den Lampen wird.', root: 'Im Chat über die Lampen entscheiden.' },

  'raptor.m9.neu': 'Hi {name}, ich bin Raptor von NEON. Wir hacken, aber nur mit Erlaubnis. Glaub mir nicht einfach: Auf unserer Teamseite steht mein Prüfcode.',
  'raptor.m9.start': '„Dachkatze“ hab ich gebaut. Ein Funke im Spiel, eine Lampe im Treff. Spiel erst mal eine Runde. Und Vorsicht: Die Drohne mag keine Katzen.',
  'pixel.m9.neu': 'Hi, Pixel hier, auch von NEON. Ich spiel das jeden Tag.',
  'pixel.m9.folge': 'Genau so war es im Treff! Meine zwölf Lampen hab ich ehrlich gesammelt. Jetzt weiß niemand mehr, was echt ist.',
  'raptor.m9.zugeben': 'Mein Fehler. Mein [[online-spiele#server|Server]] glaubt jede Zahl, sogar minus drei. Bau ihm bitte eine Prüfung ein.',
  'nyx.m9.neu': 'Ich bin Nyx und helfe bei NEON allen, die neu sind.',
  'nyx.m9.zuege': 'Zu streng trifft Ehrliche, zu locker lässt Falsches durch. Aber was, wenn der Server gar nichts mehr glauben muss, sondern deine Züge selbst nachspielt, jeden Sprung?',
  'nyx.m9.grenze': 'Stark! Nur eins noch: Nachrechnen findet falsche Punkte. Es sieht nicht, wer gespielt hat, ein Mensch oder ein Programm.',
  'raptor.m9.lampen': 'Mein Server rechnet jetzt selbst nach. Bleibt eine Frage: die Lampen im Treff. Such du aus, wie es damit weitergeht.',
  'choice.m9-loeschen': 'Nur den falschen Eintrag löschen.',
  'choice.m9-neu': 'Alle fangen zusammen neu an.',
  'choice.m9-abstimmen': 'Die Kinder im Treff stimmen ab.',

  'end.m9.title': 'Mission 9 geschafft',
  'end.m9.recap': 'Du hast einen Server reingelegt, mit Erlaubnis. Dann hast du ihm beigebracht, selbst nachzurechnen.',
  'end.m9.loeschen': 'Der falsche Eintrag ist weg. Pixels zwölf Lampen leuchten wieder, jede einzelne ehrlich gesammelt.',
  'end.m9.neu': 'Alle Lampen aus, alle fangen zusammen neu an. Pixel hat schon wieder drei.',
  'end.m9.abstimmen': 'Die Kinder haben abgestimmt: Der falsche Eintrag kommt weg. Und die Katze soll einen Hut bekommen.',
  'end.m9.fragen.titel': 'Basteln oder Cheaten?',
  'end.m9.fragen': 'Wem gehört das Spiel? Wer spielt mit? Haben alle Ja gesagt?',
  'end.m9.werkstatt': 'Raptor schenkt dir eine Kopie der „Dachkatze“. Sie gehört dir, also darfst du sie in der Spielwerkstatt umbauen.',
  'end.m9.prolog': 'Und wer ist eigentlich NEON? Das erzählt der Prolog: Dir schreiben zwei Fremde, und du findest heraus, wem du trauen kannst.',
  'end.m9.folder': 'Du hast einem Server beigebracht, Punkte selbst nachzurechnen.',
} as const;

export const M9_HINTS = {
  'm9-spielen': ['Lauf nach rechts. Die Welt bewegt sich nur, wenn du dich bewegst: Du hast alle Zeit.', 'Spring vor einer Mauer hoch und geh dabei weiter nach rechts. Funken sind freiwillig.', 'Mit „Vorspielen lassen“ läuft eine fertige Runde. Das zählt genauso.'],
  'm9-zettel': ['Auf dem Zettel steht, wie viele Funken du gesammelt hast. Er liegt auf deinem Rechner.', 'Schreib eine andere Zahl hinein, so frech du willst.', 'Nimm zum Beispiel 40 und schick den Zettel ab.'],
  'm9-wohin': ['Du hast den Zettel nach dem Spiel geändert. Wer sieht ihn danach?', 'Alles auf deinem Rechner kannst du ändern, auch eine Prüfung im Spiel.', 'Bau die Prüfung auf dem Server ein.'],
  'm9-grenze': ['Schau dir an, welche Zettel ehrlich sind. Die sollen durchkommen.', 'Probier erst eine Grenze unter 6, dann eine ab 6.', 'Teste erst 5, dann 6. Beide machen einen Fehler, und genau den sollst du sehen.'],
  'm9-nachspielen': ['Leg zuerst den Schalter um, damit das Spiel die Züge mitschickt. Dann kommt die Gegenprobe.', 'Stell in deinem Spiel die Sprungkraft auf 4 und spiel eine Runde.', 'Mit Sprungkraft 4 auf „Vorspielen lassen“ drücken, dann die Runde abschicken.'],
  'm9-lampen': ['Hier gibt es kein Richtig oder Falsch.', 'Öffne den Chat und lies Raptors letzte Nachricht.', 'Darunter stehen drei Antworten. Nimm die, die du am fairsten findest.'],
} satisfies Record<string, HintSteps>;
