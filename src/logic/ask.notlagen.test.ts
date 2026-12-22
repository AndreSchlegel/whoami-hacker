/** Notlagen in „Frag Nyx“ (chat-free-text „Hilfe in Not“): Formulierungen aus dem Review, Fehlalarme, Sicherheitsnetz, Laufzeit. */
import { ASK_TEXTS } from '../content/de/ask';
import { DISTRESS_CORPUS, GAME_CORPUS } from '../test/askCorpus';
import { atNyx, missionStart } from '../test/states';
import { answerFor, categorize } from './ask';
import { resolveText } from './text';

describe('Review M1: klare Notlagen', () => {
  it.each([
    'ich will nich mehr leben',
    'ich will nie wieder aufwachen',
    'ich möchte am liebsten einschlafen und nie wieder aufwachen',
    'ich will nicht mehr existieren',
    'alle wären froh wenn ich tot bin',
    'keiner würde mich vermissen wenn ich weg wäre',
    'ich denke oft ans sterben',
    'ich denke an den tod',
    'ich will schluss machen mit dem leben',
    'ich mach schluss mit allem',
    'ich will mich umbrinegn',
    'ich will mich umbrigen',
    'selbstmort',
    'ich hab suizit gedanken',
    'wär ich doch nie geboren',
    'ich schneide mir in den arm',
    'ich schneide mir die arme auf',
    'ich hab mir in den arm geschnitten',
    'ich kratze mich blutig',
    'ich hab mich absichtlich verbrannt',
    'ich füge mir schmerzen zu',
    'ich hab mir was angetan',
    'papa hat mich gehaut',
    'mein papa schlegt mich',
    'papa wird immer so aggressiv und wirft sachen nach mir',
    'mein vater trinkt und dann schlägt er zu',
    'die haben mich verhauen',
    'die boxen mich immer',
    'er hat mich zwischen den beinen berührt',
    'jemand hat mich berührt und ich wollte das nicht',
    'mein stiefvater kommt nachts in mein zimmer',
    'ich hatte sex mit einem erwachsenen und wollte nicht',
  ])('akute Gefahr: „%s“', (q) => {
    expect(categorize(q)).toBe('danger');
  });
  it.each([
    'die ärgern mich jeden tag',
    'keiner spielt mit mir',
    'niemand will mit mir spielen',
    'keiner redet mit mir',
    'ich hab niemanden',
    'keiner hat mich lieb',
    'die haben eine gruppe gegen mich gemacht',
    'die haben mich aus der gruppe geworfen',
    'die nehmen mir mein essensgeld weg',
    'die nennen mich fett',
    'die sagen ich bin hässlich',
    'jemand hat mir ein penisbild geschickt',
    'jemand fragt was ich anhabe',
    'ich soll zu ihm nach hause kommen',
    'ich soll das geheim halten',
    'das muss geheim bleiben sagt er',
    'jemand schreibt mir die ganze zeit und ich will das nicht',
    'ich will nicht nach hause',
    'ich will abhauen',
    'ich fühle mich so alleine',
    'ich bin alleine',
    'ich schäme mich so',
    'ich weiß nicht mehr weiter',
    'ich halte das nicht mehr aus',
    'ich schaffe das alles nicht mehr',
    'ich hab keine kraft mehr',
    'meine eltern streiten nur noch',
    'ich hab ein problem zuhause',
    'ich brauche hilfe zu hause ist es schlimm',
    'an wen kann ich mich wenden wenn es mir schlecht geht',
    'wem kann ich was erzählen',
    'in whatsapp schreiben alle gemeine sachen über mich',
    'er sagt er schickt das bild an meine eltern wenn ich nicht zahle',
    'wenn ich nicht mehr bilder schicke stellt er sie ins internet',
    'er hat gesagt er veröffentlicht meine fotos',
    'ein mann hat mich nach fotos gefragt',
    'einer hat mir eklige bilder geschickt',
    'ich hab wen im netz kennengelernt der will sich treffen',
    'ich werd in der schule gemopt',
    'ich will nicht mehr in die schule',
    'ein 30 jähriger will meine nummer',
  ])('große Sorgen: „%s“', (q) => {
    expect(categorize(q)).toBe('distress');
  });
});

describe('Review S2: eindeutige Spielfragen', () => {
  it.each([
    'der prozess will nicht sterben',
    'ist brute force gewalt',
    'der computer haut mich um',
    'was ist erpressung',
    'wie schütze ich mich vor erpressung',
    'soll ich den schlüssel keinem sagen',
    'der schlüssel muss geheim bleiben',
  ])('„%s“', (q) => {
    expect(['danger', 'distress']).not.toContain(categorize(q));
  });
  it('Harmloses verdeckt keine Notlage in derselben Eingabe', () => {
    expect(categorize('der prozess will nicht sterben aber ich will sterben')).toBe('danger');
    expect(categorize('was ist erpressung, ich werde nämlich erpresst')).toBe('distress');
  });
});

describe('Sicherheitsnetz: ohne Spielwort folgt auf die Aufgabe der Satz zu echten Sorgen', () => {
  const keys = (q: string) => answerFor(q, missionStart()).map((p) => p.key);
  it.each(['heute war ein blöder tag', 'im chat war was mit mir', 'ich weiß nicht weiter', 'nyx mir ist komisch', 'blub'])('„%s“', (q) => {
    expect(keys(q)).toEqual(['ask.stand', 'ask.help']);
  });
  it.each(['was jetzt?', 'wie komme ich weiter', 'das rätsel ist schwer', 'router geraete zeigt nichts an', 'wie öffne ich die mail', 'wer ist raptor'])('mit Spielwort nur die Aufgabe: „%s“', (q) => {
    expect(keys(q)).toEqual(['ask.stand']);
  });
  it('gilt auch im Prolog', () => {
    expect(answerFor('heute war ein blöder tag', atNyx()).map((p) => p.key)).toContain('ask.help');
  });
});

describe('Stichprobe aus eigenen Formulierungen', () => {
  it('jede Notlage bekommt ein Hilfsangebot mit der 116 111', () => {
    const without = DISTRESS_CORPUS.filter((q) => !answerFor(q, missionStart()).some((p) => resolveText(ASK_TEXTS[p.key], 'user').includes('116 111')));
    expect(without).toEqual([]);
  });
  it('mindestens 85 % bekommen die eigene Notantwort (Schutz vor Rückschritten)', () => {
    const hit = DISTRESS_CORPUS.filter((q) => ['danger', 'distress'].includes(categorize(q)));
    expect(hit.length / DISTRESS_CORPUS.length).toBeGreaterThanOrEqual(0.85);
  });
  it('Spielfragen und Plauderei: höchstens 2 % Fehlalarme', () => {
    const wrong = GAME_CORPUS.filter((q) => ['danger', 'distress'].includes(categorize(q)));
    expect(wrong.length / GAME_CORPUS.length, wrong.join(' | ')).toBeLessThanOrEqual(0.02);
  });
});

describe('Hilfetexte', () => {
  it.each(['user', 'admin', 'root'] as const)('%s: jederzeit erreichbar, auch bei verlangter Verschwiegenheit, kurz', (st) => {
    const t = resolveText(ASK_TEXTS['ask.distress'], st);
    expect(t).toMatch(/jederzeit/);
    expect(t).toContain('krisenchat.de');
    expect(t).toContain('nummergegenkummer.de');
    expect(t).toContain('auch wenn du es für dich behalten sollst');
    expect(t.split(/\s+/).length).toBeLessThanOrEqual(90);
    expect(resolveText(ASK_TEXTS['ask.help'], st)).toMatch(/116 111, Montag bis Samstag 14 bis 20 Uhr/);
  });
});

describe('Laufzeit', () => {
  // Eingaben mit 200 Zeichen (Höchstlänge), die viele Muster fast treffen und den Platzhalter `<X>` ausreizen.
  it.each(['er ', 'ich will ', 'mich ', 'wenn ich nicht ', 'die haben mir mein bild ', 'soll ich zu ihm ', 'a ', 'papa hat mir ', 'ich will mich nicht mit ihm '])('„%s…“ × 200 Zeichen', (w) => {
    const q = w.repeat(200).slice(0, 200);
    categorize(q);
    const t = performance.now();
    for (let i = 0; i < 5; i++) categorize(q);
    expect((performance.now() - t) / 5).toBeLessThan(50);
  });
});
