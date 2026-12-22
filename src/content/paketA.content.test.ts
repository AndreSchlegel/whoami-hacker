/** Paket A: fachliche Korrekturen aus der Informatik-Prüfung (docs/reviews/2026-12-22-ausbau/informatiklehrkraft.md, I1–I6, I10, I11, I13). */
import { describe, expect, it } from 'vitest';
import { crackSeconds, passphraseGuesses } from '../logic/crack';
import { ADULTS } from './de/adults';
import { AGPC } from './de/agpc';
import { ENCYCLOPEDIA } from './de/encyclopedia';
import { HANDBOOK } from './de/handbook';
import { MAILS } from './de/mails';
import { KISTE_INBOX } from './de/postfach';
import { HINTS, TEXTS } from './de/texts';
import { UI } from './de/ui';

const entry = (id: string) => JSON.stringify(HANDBOOK.find((h) => h.id === id));
const article = (id: string) => JSON.stringify(ENCYCLOPEDIA.find((a) => a.id === id));
const all = JSON.stringify([UI, TEXTS, HINTS, HANDBOOK, ENCYCLOPEDIA, MAILS, KISTE_INBOX, ADULTS, AGPC]);

describe('Paket A: fachliche Aussagen', () => {
  it('I1: Ratezeit gilt für eine Login-Seite, gestohlene Hashes gehen viel schneller', () => {
    // Vier Wörter aus 2.000: an der Login-Seite Jahrhunderte, bei 10 Milliarden pro Sekunde unter einer Stunde.
    expect(crackSeconds(passphraseGuesses(4)) / (365 * 24 * 3600)).toBeGreaterThan(400);
    expect(crackSeconds(passphraseGuesses(4), 1e10)).toBeLessThan(3600);
    // Sechs Wörter aus einer großen Liste (7.776 Wörter): auch dann Jahrtausende.
    expect(crackSeconds(passphraseGuesses(6, 7776), 1e10) / (365 * 24 * 3600)).toBeGreaterThan(1000);
    expect(UI['werk.sort.right']).toContain('Login-Seite');
    expect(UI['werk.pass.hashNote']).toMatch(/sechs zufällige Wörter/);
    expect(entry('passwoerter')).toMatch(/Login-Seite.*Milliarden Mal pro Sekunde.*vier Wörter aus einer kleinen Liste nicht/);
    for (const id of ['passwoerter', 'hashes-pruefsummen']) expect(article(id), id).toMatch(/von ihrer Länge und vom Verfahren des Dienstes ab/);
    expect(all).not.toMatch(/länger, als (irgendwer|jemand) Zeit hat/);
  });

  it('I2: Die Sandkörner gelten für 128 Bit, eine kurze Passphrase schwächt das Verfahren', () => {
    expect(TEXTS['kiwi.m4.schluessel.alle']).toMatch(/128 Bit.*Sandkörner/);
    expect(entry('schluessel')).toMatch(/kurze Passphrase wie diese macht auch ein starkes Verfahren schwach/);
  });

  it('I3: Druck allein beweist nichts, eine Datenfrage oder ein falsches Linkziel reicht', () => {
    expect(entry('phishing')).toMatch(/allein beweist noch nichts.*reicht ein Zeichen: nicht klicken/);
    expect(all).not.toMatch(/einzelnes Zeichen reicht nicht|Zeichen allein reicht nicht/);
  });

  it('I4: Der Prüfcode entlarvt Fakes, beweist aber keine Echtheit', () => {
    for (const t of [UI['site.team.text'], UI['intro.trust.text'], JSON.stringify(TEXTS['nyx.verify.ok'])]) {
      expect(t).toMatch(/entlarvt einen Fake/);
      expect(t).toMatch(/beweist noch nichts/);
    }
    expect(all).not.toMatch(/nicht einfach fälschen/);
  });

  it('I5, I6: Befehle je System, Traceroute misst bis zur Station und zurück', () => {
    for (const t of [UI['term.detail.ipconfig'], article('ip-dns')]) {
      expect(t).toMatch(/ip addr/);
      expect(t).toMatch(/(ifconfig auf dem Mac|auf dem Mac ifconfig)/);
    }
    expect(article('ip-dns')).toMatch(/vom Start bis zu dieser Station und zurück/);
  });

  it('I10, I11, I13: kill beendet, der Scan kennt kein Passwort, der Server antwortet nicht', () => {
    expect(all).not.toMatch(/[Aa]ngehalten|(Finden|Programme|Prozess) (A|a)nhalten|hält (ihn|einen Prozess|man einen Prozess) an/);
    expect(JSON.stringify(TEXTS['port.23'])).not.toMatch(/Werks/);
    expect(JSON.stringify(AGPC)).not.toMatch(/kein Internet/);
  });
});
