import type { HintChips, HintSteps, TextDef } from '../../../engine/types';

/** Texte: Mission 6 „Der Preis von gratis“ (design.md D8 bis D12). Lesebudget admin ≤ 900 Wörter (`mission6.content.test.ts`). */
export const M6_TEXTS = {
  'tip.m6.mail': 'Neue Mail: Frau Demir fragt nach einer App. Öffne „Mail“.',
  'tip.m6.pruefstand': 'Neu auf deinem Laptop: Öffne „Prüfstand“.',
  'raptor.m6.verbergen': 'Ich nutze Planino gern. Ist gratis, und ich hab nichts zu verbergen.',
  'nyx.m6.verbergen': {
    user: 'Du darfst die App mögen. Wir schauen nach, wer sie bezahlt.',
    admin: 'Mögen darfst du es. Wir schauen nach, wer dafür bezahlt.',
    root: 'Mögen: klar. Nachsehen, wer zahlt: auch.',
  },
  'nyx.m6.anmelden': {
    user: 'Frau Demir hat einen Zugang zum test-handy geteilt. Tipp im Terminal: verbinde test-handy',
    admin: 'Frau Demir hat einen Zugang zum test-handy geteilt: verbinde test-handy.',
    root: 'Zugang fürs test-handy liegt im Passwort-Manager.',
  },
  'pixel.m6.mitschnitt': {
    user: 'Lies erst adressen.txt, dann tipp: grep Ort mitschnitt.log. Der Mitschnitt ist vereinfacht: Wer bekommt den Ort?',
    admin: 'Dieser Mitschnitt ist vereinfacht, echte sind meist verschlüsselt. In adressen.txt steht, wem welche Nummer gehört. Wer bekommt den Ort?',
    root: 'Vereinfachter Mitschnitt, echte sind meist verschlüsselt. Wer bekommt den Ort?',
  },
  'choice.m6-ort-planino': 'Planino',
  'choice.m6-ort-glanzwerbung': 'Glanzwerbung',
  'choice.m6-ort-zeit': 'Der Uhrzeit-Dienst',
  'pixel.m6.ort.planino': 'Schau noch mal auf die Nummer vor „Ort“. Planino hat die 10 am Ende.',
  'pixel.m6.ort.zeit': 'Die 5 am Ende fragt nur nach der Uhrzeit. Vor „Ort“ steht eine andere Nummer.',
  'pixel.m6.ort.ok': 'Genau, eine Werbefirma. Und Planino hat 84 Kontakte hochgeladen: hier erfunden, sonst 84 Menschen, ungefragt.',
  'pixel.m6.profil': {
    user: 'Öffne regeln.txt und klick im Mitschnitt passende Zeilen an. Im Prüfstand fehlt zu jeder Vermutung noch ein Beleg.',
    admin: 'Denk wie Glanzwerbung. In regeln.txt steht, wie aus Zeilen Vermutungen werden. Bau das Profil mit Belegen.',
    root: 'Denk wie Glanzwerbung: Regeln lesen, Belege sammeln, Profil bauen.',
  },
  'nyx.m6.irrtum': {
    user: 'Eine der drei Vermutungen ist falsch. Schau nach, was in derselben Minute noch passiert ist, und streich sie durch.',
    admin: 'Eine dieser Vermutungen ist falsch, und der Mitschnitt zeigt, warum.',
    root: 'Eine Vermutung ist falsch. Streich sie, mit Beleg.',
  },
  'nyx.m6.irrtum.ok': {
    user: 'Planino hat das Handy nachts selbst geweckt. „Schläft schlecht“ stimmt also nicht, und Toni würde das nie erfahren.',
    admin: 'Planino hat das Handy nachts selbst geweckt. Im Profil steht trotzdem: schläft schlecht. Solche Fehler sieht man fast nie.',
    root: 'Planino weckt das Handy, Glanzwerbung schließt auf schlechten Schlaf. Falsch, und für Betroffene meist unsichtbar.',
  },
  'nyx.m6.geldweg': {
    user: 'Wer bezahlt nun? Öffne den Ordner Geldweg und ordne im Prüfstand zu, wer wofür zahlt.',
    admin: 'Wer bezahlt nun? Die Unterlagen liegen im Ordner Geldweg.',
    root: 'Rechnung, Preisliste, Antwort: Folge dem Geld.',
  },
  'nyx.m6.geldweg.ok': {
    user: 'Kringel kauft keine Namen, sondern Platz für [[daten-werbung|Werbung]]. Bezahlt wird für Tonis Aufmerksamkeit, aber ein Mensch ist keine Ware.',
    admin: 'Kringel kauft keine Namen, sondern [[daten-werbung|Werbeplätze]]. Verkauft wird Tonis Aufmerksamkeit, und das Profil macht sie teurer: 50 statt 20 Euro. Ein Mensch ist trotzdem keine Ware.',
    root: 'Verkauft werden [[daten-werbung|Werbeplätze]], keine Namen. Das Profil hebt den Preis von 20 auf 50 Euro. Ein Mensch ist keine Ware.',
  },
  // Pflicht in allen Stilen (D8): Der Datenschutzbeauftragte benennt das Unrecht, vorsichtig formuliert, ohne Altersgrenze.
  'nyx.m6.nowak': {
    user: 'Herr Nowak schreibt: „Für Daten von Kindern gelten strengere Regeln, und meist müssen Eltern oder Sorgeberechtigte zustimmen. Planino hat nicht danach gefragt: Das ist nicht in Ordnung, und das schreibe ich der Firma.“',
    admin: 'Herr Nowak schreibt: „Für Daten von Kindern gelten strengere Regeln. Bei Jüngeren müssen meist Eltern oder Sorgeberechtigte zustimmen. Planino hat beim Einrichten nicht danach gefragt: Das ist nicht in Ordnung, und das schreibe ich der Firma.“',
  },
  'pixel.m6.schalter': {
    user: 'Stell im Prüfstand die Schalter um und starte den Probelauf. Du darfst so oft probieren, wie du willst.',
    admin: 'Jetzt kappen wir den Abfluss. Der Probelauf geht beliebig oft.',
    root: 'Abfluss kappen, App am Leben lassen. Probelauf so oft du willst.',
  },
  'nyx.m6.weg': {
    user: 'Vom Handy geht jetzt nichts mehr an Glanzwerbung, aber was schon weg ist oder was Planino selbst weitergibt, stoppt kein Schalter. Man darf verlangen, dass es gelöscht wird, am besten zusammen mit einer erwachsenen Person.',
    admin: 'Vom Handy geht nichts mehr an Glanzwerbung. Was schon weg ist oder was Planino selbst weitergibt, stoppt kein Schalter. Aber man darf fragen, was gespeichert ist, und Löschung verlangen.',
    root: 'Handy dicht. Was schon weg ist oder was Planino selbst weitergibt, stoppt das nicht. Dafür gibt es Auskunft und das Recht, Löschung zu verlangen.',
  },
  'nyx.m6.empfehlung': {
    user: 'Zwei der vier Fragen hast du schon beantwortet, ergänz die anderen. Dann wähl eine Empfehlung: Alle drei Wege gehen, jeder hat einen Haken.',
    admin: 'Frau Demir braucht einen Aushang. Ergänz die zwei offenen Fragen und wähl eine Empfehlung. Alle drei Wege gehen, jeder hat einen Haken.',
    root: 'Zwei Fragen offen, dann deine Empfehlung. Drei Wege gehen, jeder hat einen Haken.',
  },
  'choice.m6-wahl-planino': 'Planino mit Schalter-Anleitung: gratis, aber wer nichts umstellt, gibt weiter Ort und Kontakte ab',
  'choice.m6-wahl-stundenfix': 'Stundenfix: keine Werbung, aber 2 Euro im Jahr',
  'choice.m6-wahl-offenplan': 'Offenplan: gratis durch Spenden, aber ohne Erinnerungen',
  'mail.m6.folge.planino': 'Der Aushang hängt. Eine Klasse braucht noch Hilfe mit den Schaltern. Nach Herrn Nowaks Brief sind Ort und Kontakte bei neuen Konten jetzt von Anfang an aus.',
  'mail.m6.folge.stundenfix': 'Der Aushang hängt. Für einige Familien sind 2 Euro zu viel, deshalb zahlt der Förderverein. Herrn Nowaks Brief an Planino ist trotzdem raus.',
  'mail.m6.folge.offenplan': 'Der Aushang hängt. Offenplan erinnert niemanden, also steht die Hausaufgabe wieder an der Tafel. Herrn Nowaks Brief an Planino ist trotzdem raus.',
  'nyx.m6.abmelden': { user: 'Tipp im Terminal: trennen', admin: 'Melde dich mit trennen ab.' },
  'task.m6-empfehlung.antwort': { user: 'Lies Frau Demirs Antwort in der Mail.', admin: 'Lies Frau Demirs Antwort in der Mail.', root: 'Lies Frau Demirs Antwort.' },
  // ── Freiwillig: „Ohne Namen“ (D12) ──
  'pixel.m6.umfrage': 'Freiwillig: Die Umfrage in umfrage-anonym.txt hat keine Namen. Welche Zeile ist wohl Toni?',
  'pixel.m6.umfrage.nein': 'Eine Angabe passt, die andere nicht.',
  'pixel.m6.umfrage.ja': 'Zwei Angaben reichen. Ohne Namen heißt noch nicht anonym.',
  'choice.m6-umfrage-1': 'Zeile 1',
  'choice.m6-umfrage-2': 'Zeile 2',
  'choice.m6-umfrage-3': 'Zeile 3',
  'choice.m6-umfrage-5': 'Zeile 5',
  // ── Abschluss (missionEnds.ts); Pausensatz, Export-Code und Knopf ergänzt die Oberfläche ──
  'end.m6.title': 'Mission 6 geschafft',
  'end.m6.recap': 'Du hast einen Geldweg verfolgt, ein falsches Profil widerlegt und einen Abfluss gestoppt.',
  'end.m6.folder': 'Du hast geprüft, wer für Planino bezahlt.',
  // Übertrag aufs eigene Handy (D10): keine Eingabe, keine Frage nach dem Ergebnis, nichts wird gespeichert.
  'end.m6.eigenes.titel': 'Für dein eigenes Handy (freiwillig)',
  'end.m6.eigenes.start': 'Nimm dein Handy, wenn du magst, und such dir eine App aus.',
  'end.m6.eigenes.1': '1. Darf sie deinen Standort sehen? Braucht sie das?',
  'end.m6.eigenes.2': '2. Darf sie deine Kontakte lesen? Dann können auch Daten von anderen rausgehen.',
  'end.m6.eigenes.3': '3. Schickt sie Nachrichten, die nicht von Menschen kommen?',
  'end.m6.eigenes.4': '4. Findest du „melden“ und „Konto löschen“?',
  'end.m6.eigenes.schluss':
    'Du hast schon viel freigegeben? Das geht den meisten so, und du hast nichts falsch gemacht. Jede Einstellung wirkt ab heute. Zu zweit geht es leichter, zum Beispiel mit jemandem aus der Familie oder der Schule.',
  // Die Wahl hat keine Hinweisstufen.
  'hint.wahl.m6': 'Hier gibt es kein Richtig oder Falsch. Lies die drei Steckbriefe.',
  // ── Aufgaben ──
  'task.m6-auftrag': { user: 'Lies die neue Mail und nimm den Auftrag an.', admin: 'Lies die neue Mail und nimm den Auftrag an.', root: 'Lies die neue Mail.' },
  'task.m6-anmelden': { user: 'Melde dich mit dem neuen Zugang am test-handy an.', admin: 'Melde dich am test-handy an.', root: 'Melde dich am test-handy an.' },
  'task.m6-mitschnitt': { user: 'Finde im Mitschnitt heraus, wer den Ort bekommt.', admin: 'Finde im Mitschnitt heraus, wer den Ort bekommt.', root: 'Finde heraus, wer den Ort bekommt.' },
  'task.m6-profil': { user: 'Ergänze im Prüfstand zu jeder Vermutung den Beleg.', admin: 'Bau im Prüfstand das Profil mit Belegen.', root: 'Bau das Profil mit Belegen.' },
  'task.m6-irrtum': { user: 'Streich im Prüfstand die falsche Vermutung durch.', admin: 'Widerleg im Prüfstand die falsche Vermutung.', root: 'Widerleg die falsche Vermutung.' },
  'task.m6-irrtum.herkunft': { user: 'Ordne vier Angaben zu: Woher kommen sie?', admin: 'Ordne vier Angaben zu: Woher kommen sie?', root: 'Ordne zu, woher die Angaben kommen.' },
  'task.m6-geldweg': { user: 'Ordne im Prüfstand zu, wer wofür bezahlt.', admin: 'Setz im Prüfstand den Geldweg zusammen.', root: 'Setz den Geldweg zusammen.' },
  'task.m6-schalter': { user: 'Stell die Schalter so, dass nur Nötiges rausgeht.', admin: 'Kapp den Abfluss, ohne die App lahmzulegen.', root: 'Kapp den Abfluss. Die App muss laufen.' },
  'task.m6-empfehlung': { user: 'Ergänze den Prüfbogen und wähl eine Empfehlung.', admin: 'Ergänze den Prüfbogen und wähl eine Empfehlung.', root: 'Ergänze den Prüfbogen. Wähl eine Empfehlung.' },
  'task.m6-empfehlung.abmelden': { user: 'Lies Frau Demirs Antwort und melde dich ab.', admin: 'Lies Frau Demirs Antwort und melde dich ab.', root: 'Lies die Antwort und melde dich ab.' },
} as const satisfies Record<string, TextDef>;

const LEISTUNGEN = 'Kringel: Werbeplätze. Planino: Platz und Angaben. Toni: Aufmerksamkeit und Daten.';

/** Hinweise je Rätsel (D11): [Richtung, konkreter Tipp, Lösung]. */
export const M6_HINTS = {
  'login-test-handy': [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, wie du einen geteilten Zugang benutzt.',
    'Mit verbinde und dem Gerätenamen meldest du dich an. Den Zugang fügst du im Passwort-Manager mit „Anmelden“ ein.',
    'Tipp verbinde test-handy, dann im Passwort-Manager beim aktiven Zugang auf „Anmelden“. Den Zugang selbst tippst du nie.',
  ],
  'm6-ort': [
    'Vergleich die Nummer vor „Ort“ mit adressen.txt.',
    'Tipp: grep Ort mitschnitt.log',
    'Es ist die 203.0.113.66, also Glanzwerbung.',
  ],
  'm6-profil': [
    'Lies die Zeitfenster in regeln.txt genau. Zweimal derselbe Ort reicht nicht.',
    'Wohnort: nur Zeilen nach 21 Uhr. Hobby: nur 14 bis 18 Uhr. Schlaf: Filter nach „Bildschirm“.',
    'Lindenweg Mo und Mi, Sporthalle Mo und Mi, Bildschirm Di 03:12 und Do 02:58.',
  ],
  'm6-irrtum': [
    'Handbuch „Eingetippt, nebenbei, vermutet“: Was könnte den Bildschirm sonst einschalten?',
    'Tipp: grep 03:12 mitschnitt.log. Wer war in derselben Minute noch aktiv? Klick diese Zeile an, dann steht sie im Prüfstand zur Wahl.',
    '„Schläft schlecht“ ist falsch, wegen der Mitteilung von Planino um 03:12. Klick sie im Mitschnitt an und wähl sie im Prüfstand aus.',
  ],
  'm6-herkunft': [
    'Frag bei jeder Karte: Hat Toni das getippt?',
    'Eine einzelne Messung ist nebenbei entstanden. Ein Schluss daraus ist vermutet.',
    'Getippt: Klasse. Nebenbei: Ort, Bildschirm. Vermutet: Sport.',
  ],
  'm6-geldweg': [
    { user: 'Fang bei der Rechnung an: Was hat Kringel bestellt?', admin: 'Fang bei der Rechnung an und teil den Betrag mit der Preisliste auf.' },
    { user: 'Die Preisliste sagt, was es nicht gibt: Namen.', admin: '50 Euro sind fünfmal 10 Euro. Von je 10 gehen 7 an die App.' },
    { user: LEISTUNGEN, admin: `Kringel zahlt 50, Glanzwerbung behält 15, Planino bekommt 35 und ohne Gruppe 14 Euro. ${LEISTUNGEN}` },
  ],
  'm6-schalter': [
    'Lies nach dem Probelauf, welche Zeilen noch rausgehen.',
    'Erinnerungen brauchen den Hintergrund. „Beim Benutzen“ heißt auch: morgens an der Haltestelle.',
    'Mitteilungen tagsüber, Hintergrund an, alles andere aus.',
  ],
  'm6-bogen': [
    'Ein guter Beleg beantwortet genau die Frage. Sterne und Preis tun das nicht.',
    'Schau in Planinos Antwort und in die Nacht auf Dienstag.',
    'Aufhören: die Nacht-Mitteilung. Löschen: per Mail.',
  ],
} satisfies Record<string, HintSteps>;

/** Chips neben den Hinweisstufen (Stil user). */
export const M6_HINT_CHIPS = {
  'login-test-handy': { 3: ['verbinde test-handy'] },
  'm6-ort': { 1: ['cat adressen.txt'], 2: ['grep Ort mitschnitt.log'] },
  'm6-profil': { 1: ['cat regeln.txt'], 2: ['grep Ort mitschnitt.log', 'grep Bildschirm mitschnitt.log'] },
  'm6-irrtum': { 2: ['grep 03:12 mitschnitt.log'] },
} satisfies Record<string, HintChips>;
