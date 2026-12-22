import type { TextDef } from '../../../engine/types';
import { BILDER_REGEL_KURZ, HILFE_KURZ } from '../schutz';

/**
 * Texte Mission 8 „Nur unter uns“ (Cybergrooming). Wörtlich aus `fachstelle.md`; Änderungen gehören zuerst dorthin.
 * In allen Stilen gleich, nur die Mail ist in user kürzer. Die Ausnahme für Bilder steht in `room.ausnahme` (m7.ts).
 */
export const M8_TEXTS = {
  // ── Vorwarnung: Thema und Zusatz, der Rahmen kommt aus dem Schutzrahmen (sensitive-missions) ──
  'warn.m8.topic': 'Menschen, die im Netz das Vertrauen von Kindern ausnutzen, auch sexuell',
  'warn.m8.note': 'Sexuelles wird nicht gezeigt oder genau beschrieben. Wenn du magst, spiel zusammen mit einer erwachsenen Person, der du vertraust. Allein ist auch in Ordnung.',
  'schutzkarte.m8': `Sollst du etwas geheim halten, das dir Bauchweh macht? Sag es einer erwachsenen Person, der du vertraust, dann der nächsten, bis dir jemand hilft. Du bist nie schuld, auch nicht, wenn du geantwortet oder ein Bild von dir geschickt hast. ${HILFE_KURZ}`,
  'essentials.m8': `Manche Menschen sind im Netz lange nett, um Kinder auszunutzen, auch sexuell. Achte auf Geheimnisse, Druck, Geschenke, einen anderen Kanal oder den Wunsch nach Bildern, Kamera oder einem Treffen. Ein komisches Gefühl reicht, auch wenn du die Person magst oder sie zur Familie gehört.\n1. Nicht mehr antworten. Blockieren ist nie falsch, wenn du es sofort brauchst.\n2. Einer erwachsenen Person zeigen.\n3. Zusammen Texte sichern und Hilfe holen. Löscht den Chat nicht und meldet das Konto erst danach.\n${BILDER_REGEL_KURZ}\nDroht dir jemand mit Bildern? Du bist nicht schuld. Zahl nichts, schick nichts mehr und hol sofort Hilfe. Das passiert vielen, und es gibt einen Weg heraus.\nDu bist nie schuld, auch nicht, wenn du geantwortet oder ein Bild von dir geschickt hast. Hört jemand nicht zu, sag es der nächsten Person.\n${HILFE_KURZ}`,
  'room.banner.m8': 'Nachgestellt und abgeschlossen. Hier schreibt niemand zurück.',
  'room.m8.zettel': 'Nyx_offiziell: „Schnell! Du hast 1 Minute!“\nWolke77: „Na, wie war dein Tag?“',
  'room.m8.vergleich': 'Vergleichen',
  'room.m8.langsam': 'Nyx_offiziell, ein Fake-Konto, war leicht zu erkennen: laut und eilig. Wolke77 war wochenlang nett zu Levin. Nett sein ist kein Warnzeichen. Es beweist aber auch nicht, dass jemand es gut meint. Auch ein echter Name heißt nicht: sicher.\nBeide wollten dasselbe: dass niemand davon erfährt.',
  'room.m8.begriff': 'Manchmal baut jemand im Netz Vertrauen zu einem Kind auf, um es sexuell auszunutzen. Das heißt Cybergrooming. Das können Erwachsene sein, Jugendliche oder Bekannte.',
  'room.m8.zeichen': 'Diese Zettel stammen aus vielen Wochen und sind gemischt. Welches Zeichen steckt in jedem? Du kannst nichts falsch machen.',
  'room.m8.namen': 'Anderer Kanal\nBilder oder Treffen\nDruck\nGeheimnis\nGeschenk\nSchmeicheln',
  'zettel.schmeicheln': '„Niemand versteht dich so wie ich.“\nLob ist schön. Hier sollte Levin glauben, dass er nur diese Person hat.',
  'zettel.geschenk': '„Ich hab dir was im Spiel geschenkt.“\nFür ein Geschenk musst du nichts tun und nichts zurückgeben.',
  'zettel.kanal': '„Schreib mir lieber woanders.“\nDort sieht niemand mehr, was passiert.',
  'zettel.geheimnis': '„Das bleibt unter uns, ok?“\nDas wichtigste Zeichen. Levin darf es immer einer erwachsenen Person sagen, der er vertraut.',
  'zettel.druck': '„Nach allem, was ich für dich getan hab …“\nEin schlechtes Gewissen ist kein Grund, etwas zu tun.',
  'zettel.bilder': 'Wolke77 wollte Fotos, die Kamera an und ein Treffen. Levin wollte das nicht.\nDu darfst immer Nein sagen, auch nach einem Ja. Und wenn du es nicht sagen konntest: Du bist nicht schuld. Auch wenn du die Person mochtest oder zuerst mitgemacht hast: Du bist nicht schuld.',
  'room.m8.anders': 'So kann man es auch sehen. Auf der Karte heißt es „{zeichen}“. Lies, warum.',
  'room.m8.gefuehl': 'Ein Zeichen allein beweist nichts. Du brauchst auch keinen Beweis: Ein komisches Gefühl reicht, um Hilfe zu holen.',
  'room.m8.umdrehen': 'Überleg erst selbst, dann dreh um.',
  'geheimnis.party': '„Wir planen eine Überraschungsparty.“\nSchönes Geheimnis: Am Ende freuen sich alle.',
  'geheimnis.schreiben': '„Sag niemandem, dass wir schreiben.“\nSag es einer erwachsenen Person, der du vertraust. So ein Geheimnis soll dich von anderen trennen.',
  'geheimnis.freund': '„Mir geht es schlecht. Erzähl es keinem.“\nErzähl es einer erwachsenen Person, der du vertraust, nicht der Klasse. Das ist kein Verrat, sondern Hilfe.',
  'room.m8.regel': 'Ein Geheimnis, das dir Bauchweh macht oder das du niemandem sagen darfst, darfst du immer einer erwachsenen Person sagen, der du vertraust. Das gilt auch, wenn du die Person magst oder sie zur Familie gehört.',
  'room.m8.kodex': 'Im Kodex steht: keine Geheimnisse vor den Menschen, die auf uns aufpassen. Gemeint sind Menschen, bei denen du dich sicher fühlst. Sie müssen nicht jede Nachricht lesen.',
  'weg.1': '1. Nicht mehr antworten. Blockieren ist nie falsch, wenn du es sofort brauchst. Hast du schon blockiert oder gelöscht? Das ist nicht schlimm.',
  'weg.2': '2. Einer erwachsenen Person zeigen. Levin sagt zu seinem Trainer: „Mir ist im Netz etwas passiert. Ich brauche Hilfe.“ Der Trainer winkt ab. Das liegt nicht an Levin. Zu wem geht er jetzt?\nOma · Schulsozialarbeit · 116 111 (Montag bis Samstag 14 bis 20 Uhr) oder krisenchat.de (rund um die Uhr)',
  'weg.2.oma': 'Oma bleibt ruhig, hört zu und sagt: „Gut, dass du es erzählst.“',
  'weg.2.schule': 'Die Schulsozialarbeiterin nimmt sich Zeit. Levin fragt vorher, was mit seinen Worten passiert.',
  'weg.2.telefon': 'Dort nimmt sich jemand Zeit für Levin, kostenlos. Zusammen überlegen sie, wer in der Nähe helfen kann. Am nächsten Tag geht Levin mit seiner Tante den dritten Schritt.',
  'weg.2.regel': 'Sag es der nächsten Person, bis dir jemand hilft.',
  'weg.3': '3. Zusammen sichern und Hilfe holen. Sie löschen den Chat nicht. Sie machen Screenshots vom Text, mit Namen, Datum und Uhrzeit. Eine Beratungsstelle erklärt, was bei der Polizei passiert. Levin sagt, was ihm wichtig ist. Danach gehen sie zur Polizei, melden das Konto in der App und blockieren es.',
  'weg.schuld': 'Levin fragt: „Bin ich schuld?“\nNein. Du bist nie schuld, auch nicht, wenn du geantwortet, etwas angenommen, jemanden getroffen oder ein Bild von dir geschickt hast. Schuld ist immer die Person, die das ausnutzt.',
  'room.m8.karte': 'Was soll auf die Karte? Nimm drei Sätze.',
  'room.m8.saetze': 'Du bist nie schuld.\nEin komisches Gefühl reicht.\nDu darfst jederzeit aufhören zu antworten.\nGeheimnisse, die Bauchweh machen, darfst du einer erwachsenen Person sagen, der du vertraust.\nHol auch für Freund:innen Hilfe.\nJemand hört nicht zu? Frag die nächste Person.',
  'room.m8.karte.hilfe': HILFE_KURZ,
  'room.m8.ende': 'Herr Okafor hängt die Karte neben den Kicker.\nUnd Levin? Manchmal denkt er noch daran. Dann redet er mit jemandem, dem er vertraut. Er spielt wieder, mit Leuten, die er sich aussucht. Und am Samstag ist Kickern.',
  'end.m8.title': 'Mission 8 ist zu Ende',
  'end.m8.text': 'Du weißt jetzt, wie man Hilfe holt. „Hilfe für dich“ bleibt da.',
  'hint.m8.frei': 'Hier gibt es nichts zu erraten. Klick alles in Ruhe an. Du kannst jederzeit Pause machen.',
  'folder.m8': 'Geheimnisse, die dir Bauchweh machen, darfst du immer einer erwachsenen Person sagen, der du vertraust.',
  // ── Aufgaben (in allen Stilen gleich) ──
  'task.m8-anfang': { user: 'Lies die neue Mail und hilf mit, wenn du magst.', admin: 'Lies die neue Mail und hilf mit, wenn du magst.', root: 'Lies die neue Mail und hilf mit, wenn du magst.' },
  'task.m8-anfang.oeffnen': { user: 'Öffne den Übungsraum.', admin: 'Öffne den Übungsraum.', root: 'Öffne den Übungsraum.' },
  'task.m8-langsam': { user: 'Vergleich im Übungsraum die zwei Zettel.', admin: 'Vergleich im Übungsraum die zwei Zettel.', root: 'Vergleich im Übungsraum die zwei Zettel.' },
  'task.m8-zeichen': { user: 'Finde im Übungsraum zu jedem Zettel das Zeichen.', admin: 'Finde im Übungsraum zu jedem Zettel das Zeichen.', root: 'Finde im Übungsraum zu jedem Zettel das Zeichen.' },
  'task.m8-geheimnis': { user: 'Dreh im Übungsraum die drei Karten um.', admin: 'Dreh im Übungsraum die drei Karten um.', root: 'Dreh im Übungsraum die drei Karten um.' },
  'task.m8-hilfe': { user: 'Geh im Übungsraum Levins drei Schritte mit.', admin: 'Geh im Übungsraum Levins drei Schritte mit.', root: 'Geh im Übungsraum Levins drei Schritte mit.' },
  'task.m8-karte': { user: 'Such im Übungsraum drei Sätze für die Karte aus.', admin: 'Such im Übungsraum drei Sätze für die Karte aus.', root: 'Such im Übungsraum drei Sätze für die Karte aus.' },
} as const satisfies Record<string, TextDef>;
