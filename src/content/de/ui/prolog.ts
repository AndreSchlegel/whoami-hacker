/** Beschriftungen und Terminal-Ausgaben: Prolog „Die Nachricht“. */
export const PROLOG_UI = {
  // ── Missionsauswahl und Direkteinstieg (Capability `mission-select`) ──
  'mission.prolog.title': 'Prolog: Die Nachricht',
  'mission.prolog.teaser': 'Eine Nachricht auf deinem Smartphone führt dich zu NEON.',
  // ── Handy ──
  'phone.label': 'Smartphone',
  'phone.heading': 'whoami: Hacker – Smartphone',
  'phone.newMessage': 'Neue Nachricht von {name}',
  'phone.openMessage': 'Nachricht von {name} öffnen',
  'phone.app.messages': 'Nachrichten',
  'phone.app.phoneBrowser': 'Browser',
  'phone.app.neon': 'NEON',
  'phone.nav': 'Handy-Navigation',
  'phone.chats': '‹ Chats',
  'phone.homeAria': 'Startbildschirm',
  'phone.home': '⌂ Home',
  // ── Overlays ──
  'rank.text.0': 'Du bist jetzt Mitglied bei NEON. Jedes Signal fängt klein an.',
  // ── Rangübersicht (Capability `progression`) ──
  'rank.milestone.0': 'Kommt, wenn du den Kodex annimmst.',
  // ── Webseiten ──
  'site.home.title': 'Wir sind NEON.',
  'site.home.p1':
    'Wir sind Jugendliche, die Technik verstehen wollen – und anderen helfen, sicher im Netz zu sein. Wir hacken nur mit Erlaubnis und melden, was wir finden.',
  'site.home.p2': 'Wir schreiben niemanden ungefragt an. Wer mitmachen will, löst unser offenes Rätsel und meldet sich selbst bei uns.',
  'site.home.riddle': 'Offenes Rätsel',
  'site.home.riddleText': 'Auf dieser Seite ist ein Wort versteckt. Finde es!',
  'site.home.riddleTip': 'Tipp: Manches sieht man erst, wenn man es markiert.',
  'site.home.solved': '✔ Gelöst! Du hast Kontakt mit NEON aufgenommen.',
  'site.home.answer': 'Antwort',
  'site.home.placeholder': 'Das versteckte Wort',
  'site.home.wrong': '„{answer}“ ist nicht das versteckte Wort. Schau noch genauer hin!',
  'site.home.empty': 'Gib zuerst ein Wort ein.',
} as const satisfies Record<string, string>;
