import type { HintChips, HintSteps, TextDef } from '../../../engine/types';

/** Texte: missionsübergreifend. */
export const COMMON_TEXTS = {
  'link.open': 'Link öffnen',
  // ── Berichte (Formular in der Mail-App) ──
  'bericht.legend.findings': 'Was hast du gefunden?',
  'bericht.legend.to': 'Wohin geht der Bericht?',
  'bericht.send': 'Bericht senden',
  // ── Passwort-Manager ──
  // Anmelden (remote-login): Nyx erklärt den Grund, der Gruß nennt die Erwachsene, die erlaubt (design.md D13).
  'tip.login.manager': 'Den Zugang fügst du ein. Öffne „Passwort-Manager“.',
  'bericht.legend.recommend': 'Was empfiehlst du der AG?',
  'bericht.to.okafor': 'An: Herrn Okafor (Leitung des Jugendtreffs „Die Kiste“)',
  'bericht.from.okafor': 'Herr Okafor',
  // ── Toasts & Allgemeines ──
  'toast.clue.collected': 'Hinweis gesammelt – er liegt auf der Pinnwand.',
  'toast.clue.duplicate': 'Dieser Hinweis liegt schon auf der Pinnwand.',
  'hint.title': 'Tipp',
  'hint.offer': 'Hängst du fest? Willst du einen Tipp?',
  'hint.offer.yes': 'Ja, Tipp bitte',
  'hint.offer.no': 'Nein danke',
  'hint.style.offer': 'Das ist gerade knifflig. Willst du auf den Spielstil „admin“ wechseln? Dann gibt es mehr Hilfe – dein Fortschritt bleibt.',
  'hint.style.yes': 'Ja, wechseln',
  'hint.style.offer.admin':
    'Das ist gerade knifflig. Wenn du magst, kannst du auf den Spielstil „user“ wechseln: kürzere Texte und mehr Tipps. Der Stil ist nur eine Vorliebe, keine Prüfung – du kannst jederzeit zurückwechseln und dein Fortschritt bleibt.',
  'hint.style.yes.admin': 'Ja, zu „user“ wechseln',
  'hint.style.no': 'Nein, ich bleib dran',
  // ── Aufgaben (task-display, design.md D1/D2): was zu tun ist, nie wie; user/admin mit App-Name, root nur das Ziel. ──
  // Bereitliegender Auftrag mit Vorwarnung: nennt weder Titel noch Thema (task-display).
  'task.tor': {
    user: 'In deiner Auftragsmappe liegt ein Auftrag. Öffne ihn, wenn du magst.',
    admin: 'In deiner Auftragsmappe liegt ein Auftrag. Öffne ihn, wenn du magst.',
    root: 'Ein Auftrag liegt in deiner Auftragsmappe.',
  },
  // Vorwarnung (sensitive-missions, design.md D6): {thema} und {zusatz} kommen aus der Mission.
  'gate.text': {
    user: 'In diesem Auftrag geht es um {thema}. Alles ist erfunden. {zusatz} Du kannst jederzeit aufhören oder überspringen. Niemand fragt, warum. Hilfe findest du unter „Hilfe für dich“.',
    admin:
      'In diesem Auftrag geht es um {thema}. Alle Figuren und Nachrichten sind erfunden. {zusatz} Du kannst jederzeit aufhören oder überspringen. Niemand fragt, warum. Unter „Hilfe für dich“ steht, wer dir im echten Leben hilft.',
  },
  'task.bericht.check': { user: 'Beantworte noch den Check in der Mail unter „Bericht verfassen“.', admin: 'Beantworte noch den Check in der Mail unter „Bericht verfassen“.', root: 'Beantworte noch den Check unter dem Bericht.' },
  'task.bericht': { user: 'Schreib den Bericht in der Mail unter „Bericht verfassen“.', admin: 'Schreib den Bericht in der Mail unter „Bericht verfassen“.', root: 'Schreib deinen Bericht.' },
  'task.post': { user: 'Lies die neue Mail und entscheide über den Auftrag.', admin: 'Lies die neue Mail und entscheide über den Auftrag.', root: 'Entscheide über den neuen Auftrag.' },
} as const satisfies Record<string, TextDef>;

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const COMMON_HINTS = {
  'login-ag': [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, wie du einen geteilten Zugang benutzt.',
    'Mit verbinde und dem Gerätenamen meldest du dich an. Den Zugang fügst du im Passwort-Manager mit „Anmelden“ ein.',
    'Tipp verbinde ag-pc, dann im Passwort-Manager beim Zugang für ag-pc auf „Anmelden“. Den Zugang selbst tippst du nie.',
  ],
  'login-kiste': [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, wie du einen geteilten Zugang benutzt.',
    'Mit verbinde und dem Gerätenamen meldest du dich an. Den Zugang fügst du im Passwort-Manager mit „Anmelden“ ein.',
    'Tipp verbinde kiste-pc, dann im Passwort-Manager beim aktiven Zugang auf „Anmelden“. Den Zugang selbst tippst du nie.',
  ],
  logout: [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, warum man sich abmeldet.',
    'Abmelden geht im Terminal mit einem Befehl, den dir help zeigt.',
    'Tipp trennen ins Terminal. Damit meldest du dich ab und bist wieder auf deinem Laptop.',
  ],
} satisfies Record<string, HintSteps>;

/** Chips neben den Hinweisstufen (Stil user). */
export const COMMON_HINT_CHIPS = {
  'login-ag': { 3: ['verbinde ag-pc'] },
  'login-kiste': { 3: ['verbinde kiste-pc'] },
  logout: { 3: ['trennen'] },
} satisfies Record<string, HintChips>;
