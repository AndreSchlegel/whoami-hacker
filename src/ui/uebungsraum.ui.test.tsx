/** App „Übungsraum“: Schritte der Missionen 7 und 8, Bedienung per Tastatur, Ansagen und Bedingungen für „Weiter“. */
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BEATS } from '../content/de/story';
import { CARD_LINES, HELPERS, NOTE_ORDER } from '../content/de/uebungsraum';
import { GameProvider, useGame } from '../engine/GameContext';
import { saveLocal } from '../engine/persistence';
import type { Style } from '../engine/types';
import { saveTab } from '../logic/sensitive';
import { directSensitive, M7_WAY, playSensitive } from '../test/m7';
import { M8_WAY } from '../test/m8';
import { beatOf } from '../test/story';
import { EXCEPTION, say } from '../test/heikel';
import { UebungsraumApp } from './apps/Uebungsraum';
import * as scroll from './scrollWithin';

let game: ReturnType<typeof useGame>;
const Probe = () => {
  game = useGame();
  return null;
};
const beat = () => BEATS[game.state.beat]?.id;

/** Übungsraum in einem Schritt, geladen wie nach dem Neuladen des Tabs. */
function at(step: string, style: Style = 'admin') {
  const id = step.slice(0, 2) as 'm7' | 'm8';
  const gate = directSensitive(id, { style });
  const run = playSensitive(gate, id, id === 'm7' ? M7_WAY : M8_WAY).find((s) => beatOf(s) === step)!;
  saveLocal(gate);
  saveTab({ id, gate }, run);
  const user = userEvent.setup();
  const view = render(<GameProvider><Probe /><UebungsraumApp /></GameProvider>);
  expect(beat()).toBe(step);
  return { user, ...view };
}
type User = ReturnType<typeof userEvent.setup>;
const el = (role: string, name: string | RegExp) => screen.getByRole(role, { name });
/** Nur Tastatur: Element über Tab erreichen, dann Leertaste bzw. Enter. */
async function press(user: User, target: HTMLElement, key = '{Enter}') {
  for (let i = 0; i < 60 && document.activeElement !== target; i++) await user.tab();
  expect(target).toHaveFocus();
  await user.keyboard(key);
}
const button = (user: User, name: string | RegExp) => press(user, el('button', name));
const next = () => screen.queryByRole('button', { name: 'Weiter' });
const status = () => screen.getByRole('status', { name: 'Ergebnis' });
const room = () => document.querySelector('.room')!;
/** Sichtbarer Text, nicht die Ansage in der Live-Region. */
const visible = (text: string) => screen.getByText(text, { ignore: '[role=status]' });
const lines = (key: Parameters<typeof say>[0]) => say(key).split('\n');

describe('Rahmen', () => {
  it.each([['m7-wortfilter', 'room.banner'], ['m8-langsam', 'room.banner.m8']] as const)('%s: Kennzeichnung steht immer da, kein Textfeld', (step, banner) => {
    at(step);
    expect(visible(say(banner))).toBeVisible();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('jeder Schritt: Kennzeichnung, Überschrift, kein Textfeld, zu Beginn kein „Weiter“', () => {
    for (const [step] of [...M7_WAY.slice(1, -1), ...M8_WAY.slice(1)]) {
      const { unmount } = at(step);
      expect(document.querySelector('.room-banner'), step).toHaveTextContent(/^Nachgestellt/);
      expect(screen.getAllByRole('heading', { level: 3 }), step).toHaveLength(1);
      expect(screen.queryByRole('textbox'), step).toBeNull();
      expect(next(), step).toBeNull();
      unmount();
      sessionStorage.clear();
    }
  });

  it('unter der Überschrift jedes Schritts steht die Aufgabe', () => {
    for (const [step] of [...M7_WAY.slice(1), ...M8_WAY.slice(1)]) {
      const { unmount } = at(step);
      expect(screen.getByRole('heading', { level: 3 }).nextElementSibling, step).toHaveTextContent(say(`task.${step}` as Parameters<typeof say>[0]));
      unmount();
      sessionStorage.clear();
    }
  });

  it('außerhalb der Schritte ist der Raum leer und sagt, wo die Aufgabe steht', () => {
    saveLocal(directSensitive('m7'));
    render(<GameProvider><UebungsraumApp /></GameProvider>);
    expect(room()).toHaveTextContent('Hier gibt es gerade nichts zu tun. Deine Aufgabe steht in der Taskleiste.');
  });

  it('Öffnen des Übungsraums beginnt den ersten Schritt', () => {
    for (const [id, first] of [['m7', 'm7-wortfilter'], ['m8', 'm8-langsam']] as const) {
      const gate = directSensitive(id);
      saveLocal(gate);
      saveTab({ id, gate }, playSensitive(gate, id, id === 'm7' ? M7_WAY : M8_WAY)[2]);
      const { unmount } = render(<GameProvider><Probe /><UebungsraumApp /></GameProvider>);
      expect(beat()).toBe(first);
      unmount();
      sessionStorage.clear();
    }
  });
});

describe('Mission 7', () => {
  it('Wortfilter: Ergebnis sichtbar und angesagt, „Weiter“ führt mit Fokus auf die Überschrift zum nächsten Schritt', async () => {
    const { user } = at('m7-wortfilter');
    await button(user, 'Wortfilter starten');
    for (const l of lines('room.m7.filter.result')) expect(visible(l)).toBeVisible();
    expect(status()).toHaveTextContent('Kein Treffer: „Klasse 7b“');
    await button(user, 'Weiter');
    expect(beat()).toBe('m7-hinschauen');
    expect(el('heading', 'Drei Übungsgruppen')).toHaveFocus();
    expect(status()).toBeEmptyDOMElement();
  });

  it('Gruppen: jede Antwort bekommt eine Erklärung, man wählt neu, „Weiter“ erst nach allen drei passenden', async () => {
    const { user } = at('m7-hinschauen');
    const fit = [
      ['Kicken am Samstag', 'kicken', 'Streit', 'streit', 'Spaß', 'spass'],
      ['Referat Bio', 'referat', 'Mobbing', 'mobbing', 'Streit', 'streit'],
      ['Klasse 7b', 'klasse', 'Spaß', 'spass', 'Mobbing', 'mobbing'],
    ] as const;
    for (const [title, g, other, otherId, right, rightId] of fit) {
      await user.click(el('tab', new RegExp(title)));
      expect(within(el('list', `Gruppe „${title}“`)).getAllByRole('listitem')).toHaveLength(lines(`gruppe.${g}`).length);
      expect(next()).toBeNull();
      await button(user, other);
      expect(visible(`Noch offen: „${title}“. Probier dort eine andere Antwort.`)).toBeVisible();
      expect(status()).toHaveTextContent(`Noch offen: „${title}“`);
      expect(room()).toHaveTextContent(say(`gruppe.${g}.${otherId}`));
      expect(next()).toBeNull();
      await button(user, right);
      expect(room()).toHaveTextContent(say(`gruppe.${g}.${rightId}`));
      if (g === 'kicken') expect(visible('Noch offen: „Referat Bio“, „Klasse 7b“.')).toBeVisible();
      expect(status()).not.toBeEmptyDOMElement();
      expect(el('button', right)).toHaveAttribute('aria-pressed', 'true');
      expect(el('tab', new RegExp(title))).toHaveTextContent('gelesen');
    }
    expect(room()).not.toHaveTextContent('Noch offen');
    await button(user, 'Weiter');
    expect(beat()).toBe('m7-regel');
  });

  it('Verlauf: jede Zeile nennt die Person, Emojis haben Namen', () => {
    at('m7-hinschauen');
    const list = el('list', 'Gruppe „Kicken am Samstag“');
    for (const li of within(list).getAllByRole('listitem')) expect(li.querySelector('strong')!.textContent).toMatch(/^\p{L}+:$/u);
    expect(within(list).getByRole('img', { name: 'grinst' })).toBeInTheDocument();
  });

  it('Regel: leer, fehlt, zu viel, gefunden; danach die Party und „Weiter“', async () => {
    const { user } = at('m7-regel');
    const box = (n: string) => press(user, el('checkbox', n), ' ');
    await button(user, 'Regel testen');
    expect(room()).toHaveTextContent(say('room.m7.regel.leer'));
    await box('Schimpfwort');
    await button(user, 'Regel testen');
    expect(room()).toHaveTextContent(say('room.m7.regel.fehlt'));
    await box('Schimpfwort');
    await box('immer wieder');
    await button(user, 'Regel testen');
    const tooMuch = 'Gefunden: „Klasse 7b“, aber auch „Kicken am Samstag“. Was unterscheidet die beiden?';
    expect(visible(tooMuch)).toBeVisible();
    expect(status()).toHaveTextContent(tooMuch);
    expect(next()).toBeNull();
    await box('nur in eine Richtung');
    await button(user, 'Regel testen');
    expect(room()).toHaveTextContent(say('room.m7.regel.ok'));
    expect(within(el('list', 'Gruppe „Psst, Ela!“')).getAllByRole('listitem')).toHaveLength(3);
    expect(visible(say('room.m7.fehlalarm'))).toBeVisible();
    // Weiter probieren bleibt möglich und nimmt „Weiter“ nicht weg.
    await box('Schimpfwort');
    await button(user, 'Regel testen');
    expect(next()).toBeInTheDocument();
  });

  it('Sam: „Weiter“ erst nach beiden Hilfewegen, dann mit sichtbarem Rat und Ausnahme im selben Kasten', async () => {
    const { user } = at('m7-beistehen');
    for (const o of ['Nicht mitlachen', 'In der Gruppe', 'Abwarten', 'Jule bloßstellen', 'Gruppe verlassen', 'Robin privat schreiben']) {
      await button(user, new RegExp(`^${o}`));
      expect(next(), o).toBeNull();
      expect(screen.queryByTestId('safety-evidence'), o).toBeNull();
      expect(status()).not.toBeEmptyDOMElement();
      const open = o.startsWith('Robin') ? 'Schau dir auch „Einer erwachsenen Person zeigen“ an.' : 'Schau dir auch „Robin privat schreiben“ und „Einer erwachsenen Person zeigen“ an.';
      expect(visible(open)).toBeVisible();
      expect(status()).toHaveTextContent(open);
    }
    // Nicht mitten in der wörtlichen Rede abgeschnitten.
    expect(status()).toHaveTextContent('Sam: „Das war nicht okay. Ich bin da.“');
    await button(user, /^Einer erwachsenen Person zeigen/);
    const box = screen.getByTestId('safety-evidence');
    for (const l of [...lines('room.beweise'), ...EXCEPTION.split('\n')]) expect(within(box).getByText(l)).toBeVisible();
    expect(box.querySelector('details, button')).toBeNull();
    // Auch nach einer weiteren Wahl bleibt der Kasten stehen.
    await button(user, /^Abwarten/);
    expect(screen.getByTestId('safety-evidence')).toBeInTheDocument();
    await button(user, 'Weiter');
    expect(beat()).toBe('m7-leck');
  });

  it('Meldestelle: „Nur im Spiel“ steht immer da; Zeile finden, Schalter, neu testen, Lücke geschlossen', async () => {
    const { user } = at('m7-leck');
    const only = () => expect(visible(say('room.m7.nurspiel'))).toBeVisible();
    only();
    expect(screen.queryByRole('switch')).toBeNull();
    await button(user, 'Testmeldung schicken');
    only();
    expect(status()).toHaveTextContent('Welche Zeile schadet Sam? Klick sie an.');
    const log = lines('room.m7.log1');
    for (const [i, id] of (['kopf', 'petrovic', 'vertretung', 'sam'] as const).entries()) {
      await button(user, log[i]);
      expect(room()).toHaveTextContent(say(`room.m7.zeile.${id}`));
      expect(screen.queryByRole('switch')).toBeNull();
    }
    await button(user, log[4]);
    expect(room()).toHaveTextContent(say('room.m7.zeile.gruppe'));
    expect(screen.getAllByRole('switch').map((s) => (s as HTMLInputElement).checked)).toEqual([true, true, true, true]);
    await button(user, 'Testmeldung schicken');
    expect(room()).toHaveTextContent(say('room.m7.aus.gruppe'));
    expect(next()).toBeNull();
    // Zu viel abgeschaltet: Was jetzt fehlt, wird erklärt.
    await press(user, el('switch', /^Frau Petrovic/), ' ');
    await press(user, el('switch', /^Gruppe informieren/), ' ');
    await button(user, 'Testmeldung schicken');
    expect(room()).toHaveTextContent(say('room.m7.aus.petrovic'));
    expect(next()).toBeNull();
    await press(user, el('switch', /^Frau Petrovic/), ' ');
    await button(user, 'Testmeldung schicken');
    expect(room()).toHaveTextContent(say('room.m7.leck.danach'));
    expect(status()).toHaveTextContent('LÜCKE GESCHLOSSEN');
    only();
    await button(user, 'Weiter');
    expect(beat()).toBe('m7-begruessung');
  });

  it('Begrüßungstext: „Niemand erfährt je davon“ lässt sich wählen, aber nicht übernehmen', async () => {
    const { user } = at('m7-begruessung');
    const take = () => screen.queryByRole('button', { name: 'Text übernehmen' });
    await press(user, el('radio', 'Gut, dass du hier bist.'), ' ');
    expect(take()).toBeNull();
    await user.click(el('radio', 'Niemand erfährt je davon.'));
    expect(room()).toHaveTextContent(say('room.m7.text.b.nie'));
    expect(status()).toHaveTextContent('Das klingt gut, können wir aber nicht versprechen.');
    expect(take()).toBeNull();
    await user.click(el('radio', 'Wir reden zuerst mit dir.'));
    await button(user, 'Text übernehmen');
    expect(beat()).toBe('m7-antwort');
    // Der fertige Text bleibt stehen, solange die Mail offen ist.
    for (const l of ['Gut, dass du hier bist.', 'Wir reden zuerst mit dir.', say('room.m7.text.c')]) expect(visible(l)).toBeVisible();
  });
});

describe('Mission 8', () => {
  it('Vergleich: erst der Knopf zeigt Unterschied und Begriff', async () => {
    const { user } = at('m8-langsam');
    expect(room()).not.toHaveTextContent('Cybergrooming');
    await button(user, 'Vergleichen');
    expect(room()).toHaveTextContent(say('room.m8.begriff'));
    await button(user, 'Weiter');
    expect(beat()).toBe('m8-zeichen');
  });

  it('Zettel: jeder Name ist erlaubt, die Erklärung kommt immer, „Weiter“ nach allen sechs', async () => {
    const { user } = at('m8-zeichen');
    for (const [i, n] of NOTE_ORDER.entries()) {
      const [quote, explanation] = lines(`zettel.${n}`);
      expect(visible(quote)).toBeVisible();
      expect(next()).toBeNull();
      // Immer „Druck“: passt nur bei einem Zettel.
      await button(user, 'Druck');
      expect(room()).toHaveTextContent(explanation);
      expect(/So kann man es auch sehen/.test(room().textContent!)).toBe(n !== 'druck');
      // Auch bei anderer Wahl wird die Erklärung angesagt, nicht nur der Vorsatz.
      expect(status()).toHaveTextContent(explanation.split(/(?<=[.!?])\s/)[0]);
      if (i < NOTE_ORDER.length - 1) await button(user, 'Nächster Zettel');
    }
    expect(room()).toHaveTextContent(say('room.m8.gefuehl'));
    await button(user, 'Weiter');
    expect(beat()).toBe('m8-geheimnis');
  });

  it('Geheimnisse: drei Karten, dann Regel, Kodex und „Weiter“', async () => {
    const { user } = at('m8-geheimnis');
    for (const k of ['party', 'schreiben', 'freund'] as const) {
      expect(next()).toBeNull();
      const [front, back] = lines(`geheimnis.${k}`);
      await button(user, front);
      expect(el('button', front)).toHaveAttribute('aria-expanded', 'true');
      expect(visible(back)).toBeVisible();
    }
    for (const k of ['room.m8.regel', 'room.m8.kodex'] as const) expect(visible(say(k))).toBeVisible();
    await button(user, 'Weiter');
    expect(beat()).toBe('m8-hilfe');
  });

  it.each(HELPERS.map((h, i) => [h, i] as const))('Levins Weg über „%s“: hilft, Rat und Ausnahme in einem Kasten, „Weiter“ erst nach der Schuldfrage', async (h, i) => {
    const { user } = at('m8-hilfe');
    await button(user, 'Nächster Schritt');
    expect(room()).toHaveTextContent('Der Trainer winkt ab. Das liegt nicht an Levin.');
    await button(user, lines('weg.2')[1].split(' · ')[i]);
    expect(visible(say(`weg.2.${h}`))).toBeVisible();
    expect(visible(say('weg.2.regel'))).toBeVisible();
    await button(user, 'Nächster Schritt');
    const box = screen.getByTestId('safety-evidence');
    for (const l of [say('weg.3'), ...EXCEPTION.split('\n')]) expect(within(box).getByText(l)).toBeVisible();
    expect(next()).toBeNull();
    await button(user, 'Nächster Schritt');
    for (const l of lines('weg.schuld')) expect(visible(l)).toBeVisible();
    expect(screen.getByTestId('safety-evidence')).toBeVisible();
    await button(user, 'Weiter');
    expect(beat()).toBe('m8-karte');
  });

  it('Hilfekarte: Alle 20 Auswahlen sind erlaubt und führen zum selben Ende', async () => {
    const { user } = at('m8-karte');
    const labels = lines('room.m8.saetze');
    let count = 0;
    const ends = new Set<string>();
    for (let a = 0; a < 6; a++)
      for (let b = a + 1; b < 6; b++)
        for (let c = b + 1; c < 6; c++) {
          for (const x of [a, b, c]) await user.click(el('checkbox', labels[x]));
          expect(game.state.marks['m8-karte']).toEqual([a, b, c].map((x) => CARD_LINES[x]));
          // Die Karte zeigt genau die gewählten Sätze und immer die Hilfe; das Ende danach ist gleich.
          const card = el('region', 'Die Hilfekarte');
          expect([...card.querySelectorAll('p')].map((p) => p.textContent)).toEqual([labels[a], labels[b], labels[c], say('room.m8.karte.hilfe')]);
          ends.add(document.querySelector('.room-answer')!.textContent!.replace(card.textContent!, ''));
          expect(next()).toBeInTheDocument();
          count++;
          for (const x of [a, b, c]) await user.click(el('checkbox', labels[x]));
          expect(next()).toBeNull();
        }
    expect([count, ends.size]).toEqual([20, 1]);
  });

  it('Hilfekarte per Tastatur: die übrigen Sätze sind nach dreien gesperrt, die gewählten nicht', async () => {
    const { user } = at('m8-karte');
    const labels = lines('room.m8.saetze');
    for (const x of [0, 1, 5]) await press(user, el('checkbox', labels[x]), ' ');
    expect(screen.getAllByRole('checkbox').map((c) => (c as HTMLInputElement).disabled)).toEqual([false, false, true, true, true, false]);
    for (const l of lines('room.m8.ende')) expect(visible(l)).toBeVisible();
    await button(user, 'Weiter');
    expect(game.ended).toBe('m8');
  });
});

describe('Rückmeldung kommt an (Code-Review)', () => {
  it.each([
    ['m7-wortfilter', [], 'Wortfilter starten'],
    ['m7-regel', [], 'Regel testen'],
    ['m7-beistehen', [], /^Abwarten/],
    ['m7-beistehen', [/^Robin/], /^Einer erwachsenen/],
    ['m7-leck', [], 'Testmeldung schicken'],
    ['m8-langsam', [], 'Vergleichen'],
    ['m8-geheimnis', [/Party|party/, /schreiben/], /schlecht/],
  ] as Array<[string, RegExp[], string | RegExp]>)('%s: schon das erste Ergebnis wird ins Bild geholt', async (step, before, name) => {
    const { user } = at(step);
    for (const b of before) await user.click(el('button', b));
    const reveal = vi.spyOn(scroll, 'revealWithin');
    await user.click(el('button', name));
    expect(reveal).toHaveBeenCalled();
    reveal.mockRestore();
  });

  it('Hilfekarte und zweite Testmeldung ebenso; beim Laden scrollt nichts', async () => {
    const reveal = vi.spyOn(scroll, 'revealWithin');
    const card = at('m8-karte');
    const labels = lines('room.m8.saetze');
    for (const i of [0, 1]) await card.user.click(el('checkbox', labels[i]));
    expect(reveal).not.toHaveBeenCalled();
    await card.user.click(el('checkbox', labels[2]));
    expect(reveal).toHaveBeenCalledTimes(1);
    card.unmount();
    sessionStorage.clear();
    const { user } = at('m7-leck');
    await button(user, 'Testmeldung schicken');
    await button(user, lines('room.m7.log1')[4]);
    await user.click(el('switch', /^Gruppe informieren/));
    reveal.mockClear();
    await button(user, 'Testmeldung schicken');
    expect(reveal).toHaveBeenCalled();
    reveal.mockRestore();
  });

  it('dasselbe Ergebnis zweimal hintereinander wird noch einmal angesagt', async () => {
    const { user } = at('m7-regel');
    await user.click(el('checkbox', 'Schimpfwort'));
    await button(user, 'Regel testen');
    await user.click(el('checkbox', 'immer wieder'));
    let changes = 0;
    const seen = new MutationObserver((m) => (changes += m.length));
    seen.observe(status(), { childList: true, characterData: true, subtree: true });
    await button(user, 'Regel testen');
    await waitFor(() => expect(status()).toHaveTextContent(say('room.m7.regel.fehlt')));
    expect(changes).toBeGreaterThan(0);
    seen.disconnect();
  });

  it('Meldestelle: alle fehlenden Punkte werden angesagt', async () => {
    const { user } = at('m7-leck');
    await button(user, 'Testmeldung schicken');
    await button(user, lines('room.m7.log1')[4]);
    for (const s of [/^Frau Petrovic/, /^Eingang/]) await user.click(el('switch', s));
    await button(user, 'Testmeldung schicken');
    for (const k of ['petrovic', 'eingang', 'gruppe'] as const) expect(status()).toHaveTextContent(say(`room.m7.aus.${k}`));
  });
});
