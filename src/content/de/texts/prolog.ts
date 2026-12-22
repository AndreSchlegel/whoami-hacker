import type { HintSteps, TextDef } from '../../../engine/types';
import { KODEX_NUMBERED } from '../kodex';

/** Texte: Prolog „Die Nachricht“. */
export const PROLOG_TEXTS = {
  // ── Smartphone & Ayla ──
  'conv.ayla': 'Ayla',
  'conv.nyx': 'Nyx · NEON',
  'conv.fake': 'Nyx_offiziell',
  'ayla.1': { user: 'Hast du das gesehen?? 👀', admin: 'Hast du das gesehen?? NEON sucht Rätselfans 👀' },
  'ayla.2': {
    user: 'Ich hab das Rätsel nicht geschafft 😅 Probier du mal!',
    admin: 'Das ist eine Gruppe, die Leuten hilft, sicher im Netz zu sein. Ich hab das Rätsel nicht geschafft 😅 Probier du mal!',
  },
  'tip.phone': {
    user: 'Wähl die Nachricht oben (Klick oder Tab + Enter).',
    admin: 'Wähl die Benachrichtigung oben, um die Nachricht zu öffnen (Klick oder Tab + Enter).',
  },
  // ── Nyx (Prolog) ──
  'nyx.hello': {
    user: 'Hey {name}! Ich bin Nyx von NEON, selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark!',
    admin: 'Hey {name}! Ich bin Nyx und gehöre zu NEON – bin selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark!',
    root: 'Hey {name}! Ich bin Nyx und gehöre zu NEON – bin selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark! Text in Hintergrundfarbe ist ein alter Trick: Er ist da, man sieht ihn nur nicht.',
  },
  'nyx.verify': {
    user: 'Aber Achtung: Trau Fremden im Netz nicht blind – auch mir nicht! Überprüf mich: Klick oben auf meinen Namen, da steht mein Prüfcode. Steht derselbe Code auf der Teamseite von NEON?',
    admin: 'Bevor wir weiterreden: Woher weißt du, dass ich echt bin? Trau Fremden im Netz nicht blind – auch mir nicht. Klick oben auf meinen Namen, dort steht mein Prüfcode. Vergleich ihn mit dem auf unserer öffentlichen Teamseite.',
    root: 'Bevor wir weiterreden: Woher weißt du, dass ich echt bin? Trau Fremden im Netz nicht blind – auch mir nicht. Klick oben auf meinen Namen, dort steht mein Prüfcode. Vergleich ihn mit dem auf unserer öffentlichen Teamseite. Das nennt man Prüfung über einen zweiten Kanal: Du checkst eine Behauptung an einer anderen Quelle.',
  },
  'choice.verify-match': 'Die Codes stimmen überein ✔',
  'choice.verify-mismatch': 'Die Codes sind verschieden ✖',
  'nyx.verify.retry': 'Hm, schau noch mal genau hin – Zeichen für Zeichen. Mein Prüfcode und der auf der Teamseite.',
  'nyx.verify.ok': {
    user: 'Genau! Gut, dass du nachgeprüft hast. Aber ehrlich: Ein falscher Code entlarvt einen Fake, ein richtiger beweist noch nichts. Einen öffentlichen Code kann jede:r abschreiben. Frag bei Fremden im Netz immer eine erwachsene Person.',
    admin:
      'Genau! Gut, dass du nachgeprüft hast, statt mir einfach zu glauben. Aber ehrlich: Einen öffentlichen Code kann jede:r abschreiben. Ein falscher entlarvt einen Fake, ein richtiger beweist noch nichts. Bei Menschen, die du nur aus dem Netz kennst, hilft dir keine Prüfung sicher. Frag eine erwachsene Person, bevor du jemandem vertraust.',
  },
  'fake.1': 'Hey!! Hier ist der ECHTE Account von Nyx. Das andere Konto ist ein Fake!!',
  'fake.2':
    'Schnell, schick mir deinen echten Namen und deine Schule, sonst fliegst du raus!!! Und sag niemandem, dass wir schreiben – das bleibt unter uns. Du hast 1 Minute ⏰',
  'fake.3': '??? Wo bleibt deine Antwort???',
  'choice.fake-reply': 'Antworten',
  'choice.fake-block': 'Blockieren und melden',
  'nyx.fake.intervene': {
    user: 'Stopp, schick da nichts! Der Prüfcode von „Nyx_offiziell“ ist {fakeCode}. Bei uns steht {nyxCode}. Die Person will private Daten, macht Druck und will ein Geheimnis. Das sind Warnzeichen!',
    admin:
      'Stopp, schick da nichts hin! Schau: Der Prüfcode von „Nyx_offiziell“ ist {fakeCode} – auf unserer Teamseite steht {nyxCode}. Außerdem will die Person private Daten, macht Druck und verlangt Geheimhaltung. Das sind Warnzeichen!',
  },
  'nyx.fake.explain': {
    user: 'Gut gemacht! Der hier war laut: falscher Prüfcode, private Fragen, Zeitdruck. Andere sind lange nett. Ein Zeichen bleibt gleich: „Sag niemandem was.“ Dann erzähl es einer erwachsenen Person, der du vertraust.',
    admin: 'Gut gemacht! Der hier war laut: falscher Prüfcode, Fragen nach Name und Schule, Zeitdruck. Andere sind wochenlang nett und haben viel Geduld. Ein Zeichen bleibt gleich: „Das bleibt unter uns.“ Sollst du so etwas geheim halten, erzähl es einer erwachsenen Person, der du vertraust.',
  },
  'nyx.kodex.1': 'Bei NEON gibt es einen Kodex, also feste Regeln. Er ist das Wichtigste, was wir haben:',
  'nyx.kodex.2': KODEX_NUMBERED,
  'nyx.kodex.3': 'Punkt 5 ist mir besonders wichtig: Zeig deinen Eltern oder anderen Erwachsenen, die auf dich aufpassen, ruhig, was du hier machst. Bei NEON gibt es keine Geheimnisse vor ihnen. Willst du dabei sein?',
  'choice.kodex-accept': 'Ich nehme den Kodex an',
  'nyx.laptop': 'Willkommen bei NEON, {name}! Für echte [[ethik-recht|Hacker-Arbeit]] brauchst du mehr als ein Handy. Mit dem Kodex schaltet NEON deinen Übungs-Laptop frei 💻',
  // ── Im echten Leben ──
  'reallife.intro': 'Das eben war Teil des Spiels. Aber so etwas passiert auch in echt.',
  'reallife.1': 'Wenn dich Unbekannte anschreiben: Schick keine privaten Daten wie Name, Adresse, Schule oder Fotos.',
  'reallife.2': 'Lass dich nicht unter Druck setzen. Auch wer lange nett ist, kann dich ausnutzen wollen. Nett sein ist kein Warnzeichen, Geheimhaltung schon.',
  'reallife.3': 'Will jemand, dass du etwas geheim hältst („Das bleibt unter uns“)? Das ist ein Warnzeichen. Erzähl es einer erwachsenen Person.',
  'reallife.4': 'Auch Webseiten und Codes lassen sich fälschen. Bei Menschen, die du nur aus dem Netz kennst, frag immer eine erwachsene Person.',
  'reallife.5': 'Wenn dir etwas komisch vorkommt: Sprich mit einer erwachsenen Person, der du vertraust. Hilfe: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Sonst: krisenchat.de, rund um die Uhr.',
  'reallife.fiction': 'NEON und Nyx gibt es nur in diesem Spiel. Schreibt dich jemand so an, ist das ein Fake: blockieren und einer erwachsenen Person zeigen.',
  // ── Aufgaben (task-display, design.md D1/D2): was zu tun ist, nie wie; user/admin mit App-Name, root nur das Ziel. ──
  'task.p2-phone': { user: 'Öffne die neue Nachricht oben auf dem Handy.', admin: 'Öffne die neue Nachricht oben auf dem Handy.', root: 'Lies die neue Nachricht.' },
  'task.p3-hidden': { user: 'Löse das Rätsel auf der NEON-Seite im Browser.', admin: 'Löse das Rätsel auf der NEON-Seite.', root: 'Löse das Rätsel von NEON.' },
  'task.p4-name': { user: 'Such dir einen Hackernamen aus und bestätige ihn.', admin: 'Such dir einen Hackernamen aus.', root: 'Wähle deinen Hackernamen.' },
  'task.p5-nyx': { user: 'Prüf in der NEON-App, ob Nyx wirklich zu NEON gehört.', admin: 'Prüf in der NEON-App, ob Nyx echt ist.', root: 'Prüf, ob Nyx echt ist.' },
  'task.p5-nyx.andere': { user: 'Schau dir in der NEON-App die andere neue Nachricht an.', admin: 'Schau dir die andere neue Nachricht an.', root: 'Schau dir die andere Nachricht an.' },
  'task.p8-kodex': { user: 'Lies den Kodex von NEON in der NEON-App.', admin: 'Lies den Kodex von NEON in der NEON-App.', root: 'Lies den Kodex von NEON.' },
} as const satisfies Record<string, TextDef>;

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const PROLOG_HINTS = {
  'hidden-word': [
    'Manches auf Webseiten sieht man erst, wenn man genauer hinschaut.',
    'Markier mal den ganzen Text der Seite: Strg+A (am Mac: Cmd+A).',
    'Zwischen den Absätzen steht in Hintergrundfarbe das Wort „whoami“. Webseiten können Text verstecken, indem er dieselbe Farbe hat wie der Hintergrund. Tipp es ins Antwortfeld.',
  ],
  'verify-nyx': [
    'Wo könnte NEON öffentlich zeigen, wer dazugehört?',
    'Öffne die NEON-Seite im Browser und dort „Team“. Vergleich den Code mit dem in Nyx’ Profil (oben im Chat auf den Namen klicken).',
    'Auf der Teamseite steht bei Nyx {nyxCode} – genau wie im Chatprofil: Die Codes stimmen überein. „Nyx_offiziell“ hat {fakeCode}. Das ist ein Fake: blockieren und melden.',
  ],
} satisfies Record<string, HintSteps>;
