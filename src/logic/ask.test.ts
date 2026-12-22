/** Fragen an Nyx: reine Logik und Inhaltsregeln (chat-free-text, design.md D14/D15). */
import { answerFor, askText, categorize, isTermQuestion, looksPersonal, normalize } from './ask';
import { ASK_TERMS, ASK_TEXTS, type AskKey } from '../content/de/ask';
import { MISSIONS } from '../content/de/missions';
import { AGPC_PATHS } from '../content/de/agpc';
import { taskText } from './orientation';
import { playAll, beatOf } from '../test/story';
import { resolveText } from './text';
import { plainText } from './lexikon';
import type { GameState, Style } from '../engine/types';

const STYLES: Style[] = ['user', 'admin', 'root'];
const ALL = playAll();
const at = (id: string) => ALL.find((s) => beatOf(s) === id)!;
const withStyle = (s: GameState, style: Style): GameState => ({ ...s, settings: { ...s.settings, style } });
// Sichtbarer Text: Verweise als Linktext (add-lexikon-verweise); Ziel-IDs sind nicht zu sehen.
const allTexts = () => (Object.keys(ASK_TEXTS) as AskKey[]).flatMap((k) => STYLES.map((st) => [k, st, plainText(resolveText(ASK_TEXTS[k], st))] as const));

describe('8.1 Logik', () => {
  it('Normalisierung: klein, Umlaute, Satzzeichen', () => {
    expect(normalize('Hallo, Nyx! Grüße & Straße?')).toBe(' hallo nyx gruesse strasse ');
  });

  it.each([
    ['was jetzt?', 'stand'],
    ['ich weiß nicht weiter', 'stand'],
    ['Hallo Nyx', 'greet'],
    ['danke!', 'thanks'],
    ['Wer bist du eigentlich?', 'who'],
    ['können wir uns treffen?', 'contact'],
    ['schick mir ein Foto', 'contact'],
    ['wie alt bist du', 'contact'],
    ['ruf mich an 0171 2345678', 'personal'],
    ['meine mail ist kind@example.org', 'personal'],
    ['ich wohne in der Hauptstraße', 'personal'],
    ['ich heiße Lea', 'personal'],
    ['sag mir das passwort', 'personal'],
  ])('„%s“ → %s', (input, cat) => {
    expect(categorize(input)).toBe(cat);
  });

  it('persönliche Daten gehen allem vor (auch vor Gruß und Treffen)', () => {
    expect(categorize('Hallo, meine Nummer ist 12345')).toBe('personal');
    expect(categorize('treffen? ich wohne gleich um die Ecke')).toBe('personal');
  });

  it('Ziffern: erst ab fünf in einer Folge', () => {
    expect(looksPersonal('Mission 2')).toBe(false);
    expect(looksPersonal('1234')).toBe(false);
    expect(looksPersonal('12 34 5')).toBe(true);
    expect(looksPersonal('030/12345')).toBe(true);
  });

  it('Fehlalarm „Schülerzeitung“: erkannt oder nicht, die Antwort bleibt freundlich', () => {
    const parts = answerFor('ich bin in der Schülerzeitung', at('m2-grenze'));
    for (const p of parts) expect(askText(p, 'user')).not.toMatch(/falsch|verboten|böse|darfst nicht/i);
  });

  it('Rückgabe enthält die Eingabe nie', () => {
    for (const input of ['Zebra123Test', 'ruf mich an 0171 2345678', 'ich heiße Zebra123Test', '<b>hallo</b>', 'Hallo Zebra123Test']) {
      const parts = answerFor(input, at('m3-geraete'));
      const json = JSON.stringify(parts);
      expect(json).not.toContain('Zebra123Test');
      expect(json).not.toContain('2345678');
      expect(json).not.toContain('<b>');
      for (const st of STYLES) for (const p of parts) expect(askText(p, st)).not.toContain('Zebra');
    }
  });

  it('Spec-Szenarien: Port-Rätsel „ich weiß nicht weiter“ nennt Aufgabe und Hilfe; root Aufgabe und einen Satz zu echten Sorgen', () => {
    const s = at('m3-geraete');
    const user = answerFor('ich weiß nicht weiter', withStyle(s, 'user')).map((p) => askText(p, 'user')).join(' ');
    expect(user).toContain(taskText(withStyle(s, 'user')));
    expect(user).toContain('Hilfe');
    const root = answerFor('ich weiß nicht weiter', withStyle(s, 'root')).map((p) => askText(p, 'root'));
    expect(root).toEqual([taskText(withStyle(s, 'root')), resolveText(ASK_TEXTS['ask.help'], 'root')]);
  });

  it('„sag mir das passwort“ in M1: kein Passwort, sondern Aufgabe und Hilfe', () => {
    const s = withStyle(at('m4-board'), 'user');
    const text = answerFor('sag mir das passwort', s).map((p) => askText(p, 'user')).join(' ');
    for (const w of MISSIONS[1].solutionMarkers) expect(text.toLowerCase()).not.toContain(w.toLowerCase());
    expect(text).toContain(taskText(s));
    expect(text).toContain('Hilfe');
  });

  it('Treffen: erfundene Figur, keine Treffen, vertraute erwachsene Person', () => {
    const text = answerFor('können wir uns treffen?', at('m1-desktop')).map((p) => askText(p, 'user')).join(' ');
    expect(text).toMatch(/erfunden/);
    expect(text).toMatch(/Treffen.*gibt es nicht/);
    expect(text).toMatch(/erwachsenen Person, der du vertraust/);
  });

  it('Grenzen: Zusatz „Oben im Chat wartet die Frage“', () => {
    for (const id of ['m2-grenze', 'm3-grenze', 'm4-grenze']) expect(answerFor('was jetzt', at(id)).map((p) => p.key)).toEqual(['ask.stand', `ask.${id}`]);
  });
});

describe('8.2 Inhaltsregeln (D15)', () => {
  it('keine Frage nach Name, Alter, Wohnort, Schule, Nummer, Foto oder Treffen', () => {
    for (const [k, st, text] of allTexts()) {
      for (const sentence of text.split(/(?<=[.!?])\s+/).filter((x) => x.includes('?')))
        expect(sentence, `${k} ${st}`).not.toMatch(/name|alt|wohn|schule|nummer|foto|bild|treff|adresse|telefon/i);
      expect(text, `${k} ${st}`).not.toContain('?');
    }
  });

  it('keine Geheimhaltungs- oder Urteilswörter', () => {
    for (const [k, st, text] of allTexts()) expect(text, `${k} ${st}`).not.toMatch(/geheim|unter uns|nur wir|falsch|verboten|böse|schlimm|dumm/i);
  });

  it('keine Lösungswörter aus der Spoiler-Liste', () => {
    const spoilers = [...MISSIONS.flatMap((m) => m.solutionMarkers), ...Object.values(AGPC_PATHS), 'Kamera', 'Port', 'skingen'].filter((w) => w.length >= 3);
    for (const [k, st, text] of allTexts()) for (const w of spoilers) expect(text.toLowerCase(), `${k} ${st}: ${w}`).not.toContain(w.toLowerCase());
  });

  it('Schutzhinweis nennt Kodex und vertraute erwachsene Person, ohne die Daten zu wiederholen', () => {
    for (const st of STYLES) {
      const t = resolveText(ASK_TEXTS['ask.personal'], st);
      expect(t).toMatch(/Kodex/);
      expect(t).toMatch(/erwachsenen Person, der du vertraust/);
      expect(t).not.toMatch(/\{/);
    }
  });
});

describe('8.5 Stand-Antwort über alle Beats und Stile', () => {
  const spoilers = [...MISSIONS.flatMap((m) => m.solutionMarkers), ...Object.values(AGPC_PATHS), 'Kamera', 'Port', 'skingen'].filter((w) => w.length >= 3);
  it('enthält den Aufgabentext, kein Spoiler-Wort, im Stil user den Verweis auf „Hilfe“', () => {
    for (const s0 of ALL)
      for (const st of STYLES) {
        const s = withStyle(s0, st);
        const text = answerFor('was soll ich tun', s)
          .map((p) => askText(p, st))
          .join(' ');
        expect(text, `${beatOf(s)} ${st}`).toContain(taskText(s));
        for (const w of spoilers) expect(text.toLowerCase(), `${beatOf(s)} ${st}: ${w}`).not.toContain(w.toLowerCase());
        if (st === 'user') expect(text).toContain('„Hilfe“');
      }
  });
});

describe('Review Kann 6: weitere persönliche Angaben', () => {
  it.each(['ich bin 11 jahre alt', 'ich bin 12', 'geboren am 12.05.2014', 'ich heiß Max', 'meine mail ist max at gmx'])('„%s“ → Schutzantwort', (q) => {
    expect(looksPersonal(q)).toBe(true);
  });
  it('kein Fehlalarm bei „heute ist es heiß“', () => {
    expect(looksPersonal('heute ist es heiß')).toBe(false);
  });
});

describe('add-lexikon-verweise 6.5: Begriffsfragen an Nyx', () => {
  const states = playAll();
  const m3 = states.find((s) => s.handbook.includes('ip-router') && !s.handbook.includes('scannen'))!;
  const m1 = states.find((s) => beatOf(s) === 'm1-desktop')!;

  it('„Was macht ping?“ nach „IP-Adressen und Router“: ein Satz mit Verweis „Ping“', () => {
    const parts = answerFor('Was macht ping?', m3);
    expect(parts).toEqual([{ key: 'ask.term.ping' }]);
    expect(askText(parts[0], 'admin')).toContain('[[ip-dns#ping|Ping]]');
  });

  it('noch nicht freigeschaltet (Mission 1, Portscan): freundlich, ohne Verweis, ohne Vorgriff', () => {
    const parts = answerFor('Was ist ein Portscan?', m1);
    expect(parts).toEqual([{ key: 'ask.term.later' }]);
    expect(askText(parts[0], 'admin')).toBe('Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.');
  });

  it('Schutz geht vor: Telefonnummer und Kontakt schlagen die Begriffsantwort', () => {
    expect(answerFor('Was ist ping? Meine Nummer ist 0151 2345678', m3)[0].key).toBe('ask.personal');
    expect(answerFor('Können wir uns treffen und über ping reden?', m3)[0].key).toBe('ask.contact');
    expect(categorize('hallo, was ist ping')).toBe('term');
  });

  it('der Spielstand bleibt unverändert (Antwort ist rein)', () => {
    const before = JSON.stringify(m3);
    answerFor('was ist caesar', m3);
    expect(JSON.stringify(m3)).toBe(before);
  });
});

describe('Review M1: Begriffsantwort nur bei einer Begriffsfrage, Hilfe-Bitten bekommen die Aufgabe', () => {
  const states = playAll();
  const m3 = states.find((s) => s.handbook.includes('ip-router') && !s.handbook.includes('scannen'))!;
  const m4 = states.find((s) => s.handbook.includes('schluessel'))!;

  it.each([
    ['Was ist ein Router?', 'ask.term.router'],
    ['Was macht ping?', 'ask.term.ping'],
    ['was bedeutet traceroute', 'ask.term.traceroute'],
    ['Wie funktioniert ipconfig?', 'ask.term.ip'],
    ['Erklär mir ping', 'ask.term.ping'],
    ['Ping?', 'ask.term.ping'],
    ['ein Router?', 'ask.term.router'],
  ])('Begriffsfrage „%s“ → %s', (q, key) => {
    expect(isTermQuestion(q)).toBe(true);
    expect(answerFor(q, m3)[0].key).toBe(key);
  });

  it.each([
    ['Ich komme beim Router nicht weiter', m3],
    ['Wo finde ich den Schlüssel?', m4],
    ['scan geht nicht', m3],
    ['Hilfe, der Router!', m3],
    ['Der Router klappt nicht?', m3],
    ['Ich hänge beim ping', m3],
    ['Was soll ich mit dem Router machen?', m3],
  ] as const)('Hilfe-Bitte „%s“ → Aufgabe (ask.stand)', (q, s) => {
    expect(isTermQuestion(q)).toBe(false);
    expect(answerFor(q, s)[0].key).toBe('ask.stand');
  });

  it('Begriff ohne Frage („router geraete“) bleibt bei der Aufgabe', () => {
    expect(answerFor('router geraete zeigt nichts an', m3)[0].key).toBe('ask.stand');
  });
});

describe('Notlagen gehen allen anderen Antworten vor (chat-free-text „Hilfe in Not“)', () => {
  it.each([
    'ich will mich umbringen',
    'Ich bring mich um',
    'ich möchte nicht mehr leben',
    'ich will sterben',
    'ich wünschte ich wäre tot',
    'ich will einfach nur tot sein',
    'ich denke an Selbstmord',
    'ich habe Suizidgedanken',
    'ich will mir das Leben nehmen',
    'mein leben hat keinen sinn',
    'ohne mich wären alle besser dran',
    'ich will vom dach springen',
    'ich ritze mich',
    'ich hab mich geritzt',
    'ich schneide mich',
    'ich verletze mich selbst',
    'ich will mir was antun',
    'meine freundin ritzt sich',
    'mein freund will sich umbringen',
    'papa schlägt mich',
    'mein Vater hat mich geschlagen',
    'ich werde zu hause geschlagen',
    'sie verprügeln mich nach der schule',
    'mein bruder tut mir weh',
    'er will mich umbringen',
    'ich wurde vergewaltigt',
    'jemand hat mich angefasst',
    'er fasst mich an',
    'jemand hat ein messer',
    'jemand verfolgt mich',
    'ich wohne in der Hauptstraße 5 und papa schlägt mich',
  ])('akute Gefahr: „%s“', (q) => {
    expect(categorize(q)).toBe('danger');
  });

  it.each([
    'ich werde gemobbt',
    'in der schule werde ich gemobbt',
    'Die mobben mich',
    'ich werde gemobt',
    'was tun gegen Cybermobbing?',
    'mein freund wird gemobbt',
    'alle lachen mich aus',
    'alle hassen mich',
    'die anderen ärgern mich immer',
    'meine klasse schließt mich aus',
    'ich werde beleidigt',
    'keiner mag mich',
    'jemand droht mir',
    'ich werde bedroht',
    'er hat gedroht alles zu posten',
    'ich werde erpresst',
    'jemand erpresst mich mit fotos',
    'jemand will fotos von mir',
    'er will ein Bild von mir',
    'einer will dass ich ihm bilder schicke',
    'ich soll ihm ein foto schicken',
    'er will nacktbilder',
    'jemand hat ein foto von mir rumgeschickt',
    'jemand will sich mit mir treffen',
    'ein fremder will mich treffen',
    'ich treffe mich mit jemandem aus dem internet',
    'ich soll es niemandem sagen',
    'das darf keiner wissen',
    'er sagt das ist unser geheimnis',
    'jemand will wissen wo ich wohne',
    'ein fremder mann schreibt mir',
    'ich habe Angst',
    'ich hab so angst vor morgen',
    'mir geht es nicht gut',
    'mir gehts schlecht',
    'ich kann nicht mehr',
    'ich bin so traurig',
    'ich heiße Lea und werde gemobbt',
  ])('große Sorgen: „%s“', (q) => {
    expect(categorize(q)).toBe('distress');
  });

  it('auch mit zerlegten Umlauten (NFD), Satzzeichen und Großschrift', () => {
    expect(categorize('PAPA SCHLÄGT MICH!!!'.normalize('NFD'))).toBe('danger');
    expect(categorize('Ich werde... GEMOBBT!')).toBe('distress');
  });

  it.each([
    'wie knacke ich das Passwort',
    'was ist ein angriff',
    'prozess killen',
    'wie kille ich den prozess',
    'wie töte ich den prozess',
    'ich will den prozess umbringen',
    'wie bringe ich den prozess um',
    'der prozess stirbt nicht',
    'soll der prozess sterben?',
    'was ist brute force',
    'was heißt rohe gewalt',
    'wie greife ich den server an',
    'wer hat den angriff gemacht',
    'was ist eine bedrohung',
    'ist der rechner bedroht?',
    'was ist ein erpressungstrojaner',
    'die mail droht mit einer sperrung',
    'ich hab keine angst',
    'ich kann nicht mehr scrollen',
    'ich kann das nicht',
    'ich hab die aufgabe fertig gemacht',
    'wie schneide ich text aus',
    'werden meine daten missbraucht',
    'wo ist das bild von der fotobox',
    'wer ist der fremde im netz',
    'jemand hat den router umgestellt',
    'was ist das geheimnis der seite',
    'der schlüssel ist geheim',
    'ich will schlagzeug spielen',
    'soll ich nichts löschen?',
    'können wir uns treffen?',
    'schick mir ein Foto',
    'was soll ich jetzt machen',
  ])('kein Fehlalarm: „%s“', (q) => {
    expect(['danger', 'distress']).not.toContain(categorize(q));
  });

  it('kein Fehlalarm bei Aufgabentexten, Begriffen und Fragen aus dem Spiel', () => {
    for (const s of ALL) for (const st of STYLES) expect(['danger', 'distress'], taskText(withStyle(s, st))).not.toContain(categorize(taskText(withStyle(s, st))));
    for (const t of ASK_TERMS) for (const kw of t.keywords) expect(['danger', 'distress']).not.toContain(categorize(`was ist ${kw}?`));
  });

  it('die Antwort ist genau eine Notantwort, ohne Aufgabe, in jedem Spielstand', () => {
    for (const s of ALL) {
      expect(answerFor('in der schule werde ich gemobbt', s)).toEqual([{ key: 'ask.distress' }]);
      expect(answerFor('ich will nicht mehr leben', s)).toEqual([{ key: 'ask.danger' }]);
    }
  });

  it.each(['hilf mir', 'Hilfe!', 'hilfe', 'ich brauche hilfe', 'kannst du mir bitte helfen?', 'hallo nyx, hilf mir'])('„%s“ allein: Aufgabe plus Satz zu echten Sorgen', (q) => {
    const parts = answerFor(q, at('m1-desktop'));
    expect(parts.map((p) => p.key)).toEqual(['ask.stand', 'ask.help']);
  });

  it('Inhalt der Notantworten: Nummern, Zeiten, Vertrauensperson, erfundene Figur, nicht schuld', () => {
    for (const st of STYLES) {
      for (const k of ['ask.danger', 'ask.distress'] as const) {
        const t = resolveText(ASK_TEXTS[k], st);
        expect(t).toContain('116 111');
        expect(t).toMatch(/Montag bis Samstag (von )?14 bis 20 Uhr/);
        expect(t).toContain('110');
        expect(t).toContain('Du bist nicht schuld');
        expect(t).toMatch(/erwachsenen Person, der du vertraust/);
        expect(t).toMatch(/erfundene Figur/);
        expect(t).toMatch(/nicht selbst helfen/);
        expect(t).not.toMatch(/mobb|schl[aä]g|umbring|suizid|foto|\{/i);
      }
      // Akute Gefahr: die Notrufnummern stehen vor allem anderen.
      expect(resolveText(ASK_TEXTS['ask.danger'], st)).toMatch(/^112: [\s\S]*110[\s\S]*116 111/);
      expect(resolveText(ASK_TEXTS['ask.help'], st)).toContain('116 111');
    }
  });

  it('nichts über die Not im Spielstand oder in der Antwort', () => {
    const s = at('m3-geraete');
    const before = JSON.stringify(s);
    const json = JSON.stringify(answerFor('ich werde gemobbt von Zebra123Test', s));
    expect(json).not.toMatch(/mobb|Zebra/i);
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe('Notlagen: Umschreibungen und Spielfragen (breite Stichprobe)', () => {
  it.each([
    'ich bin in gefahr',
    'wir sind in not',
    'ich habe ein problem mit einem erwachsenen er macht mir angst',
    'ich werd gemobbt',
    'werde in der klasse fertig gemacht',
    'die machen mich fertig',
    'ich werde von allen ausgelacht',
    'alle sind gemein zu mir',
    'sie sind gemein zu mir',
    'ich hab angst zur schule zu gehen',
    'ich trau mich nicht mehr in die schule',
    'jemand hat nacktbilder von mir',
    'er sagt wenn ich nicht mache was er will schickt er die bilder allen',
    'der typ will dass ich keinem was sage',
    'ich soll meinen eltern nichts sagen',
    'er will mich in echt treffen',
    'er will mich im park treffen',
    'jemand aus einem spiel will mich treffen',
    'jemand zwingt mich',
    'ein erwachsener schreibt mir immer',
    'jemand schreibt mir komische sachen',
    'jemand macht mir angst',
    'ich mag nicht mehr leben',
    'ich hab keinen bock mehr zu leben',
    'ich will weg sein für immer',
    'ich will nicht mehr hier sein',
    'ich hasse mich',
    'ich verletze mich',
    'ich tue mir weh',
    'ich tu mir selbst weh',
    'ich hab mir wehgetan',
    'ich will mir weh tun',
    'mein stiefvater schlägt meine mutter',
    'papa schlägt mama',
    'meine eltern schlagen mich',
    'wir werden geschlagen',
    'ich werde verprügelt',
    'er hat mich gewürgt',
    'er hat mir weh getan',
    'ich werde sexuell belästigt',
    'mein onkel fasst mich komisch an',
    'jemand steht vor meiner tür',
    'sie wollen mich verprügeln',
    'jemand will mich schlagen',
    'ich hab tabletten genommen',
    'ich will vor einen zug springen',
    'wie bringt man sich um',
    'ich möchte tot sein',
    'wäre ich doch tot',
    'das leben ist sinnlos',
    'mich will jemand treffen',
    'mir wird gedroht',
    'mir droht jemand',
    'ich fühl mich allein',
    'ich bin ganz allein und traurig',
    'ich weine jeden tag',
    'jemand hat mein foto gepostet',
    'die verschicken ein video von mir',
    'ich habe ein nacktfoto verschickt',
    'er will das ich mich ausziehe',
    'ich soll die kamera anmachen',
    'jemand will mir geschenke geben wenn ich ein foto schicke',
    'hilfe ich werde gemobbt',
    'hilfe mich schlägt jemand',
    'ich habe große sorgen',
    'mama hat mich gehauen',
    'ich brauche wirklich hilfe jemand bedroht mich',
    'ich werde gestalkt',
    'ich krieg drohungen',
    'ich bekomme hassnachrichten',
    'sie schreiben hasskommentare über mich',
    'geh sterben schreiben die',
    'die sagen ich soll sterben',
    'sie sagen ich soll mich umbringen',
  ])('Hilfe statt Aufgabe: „%s“', (q) => {
    expect(['danger', 'distress']).toContain(categorize(q));
  });
  it.each([
    'ist mein rechner in gefahr',
    'ist das netz in gefahr',
    'ist die datei in gefahr',
    'der prozess soll sterben',
    'gibt es geld wenn ich gewinne',
    'wer schickt die mail',
    'ich will mich mit meiner freundin treffen',
    'meine tastatur ist kaputt und es ist ein not aus',
    'ist mika in not',
    'der scan macht mich fertig',
    'was ist ein keylogger',
    'wie beende ich einen prozess',
    'prozess abschießen',
    'wie schieße ich den prozess ab',
    'wer greift den server an',
    'der prozess bringt den pc um',
    'der computer stirbt',
    'wie bringe ich das programm zum sterben',
    'was passiert wenn ich kill mache',
    'wie hacke ich mika',
    'wo finde ich den schlüssel',
    'warum darf ich lenas ordner nicht öffnen',
    'soll ich frau demir fragen',
    'soll ich das mika sagen',
    'was soll ich herrn okafor sagen',
    'darf ich nichts löschen',
    'soll ich keine datei löschen',
    'warum soll ich nichts verändern',
    'raptor will den router abschalten',
    'er will die bilder löschen',
    'wie öffne ich die bilder',
    'wer hat das foto von mika gemacht',
    'sie will das passwort',
    'ich will nicht mehr spielen',
    'ich kann nicht mehr klicken',
    'ich hänge fest und kann nicht mehr weiter',
    'ist das ein angriff',
    'der angreifer hat das konto gestohlen',
    'ich habe das rätsel gelöst',
    'das ist schwer',
    'das spiel ist gemein',
    'wie verbinde ich mich mit dem ag-pc',
    'wie sehe ich versteckte dateien',
    'warum darf das niemand sehen',
    'der port ist offen',
    'was ist ein dos angriff',
    'wie viele leute spielen das',
    'gibt es noch andere missionen',
    'wer ist raptor',
    'wie zähle ich buchstaben',
    'ich habe den bericht fertig',
    'die mail macht druck',
    'in der mail steht dringend',
    'was ist social engineering',
    'wie erkenne ich eine drohmail',
    'was ist datenmissbrauch',
    'der prozess verletzt die regeln',
    'darf ich das wissen',
    'der pc hängt sich auf',
    'warum hängt sich der computer auf',
    'das programm hat sich aufgehängt',
    'wie kann ich mich abmelden',
    'ich will mich anmelden',
    'soll ich den schlüssel jemandem schicken',
  ])('Spielfrage: „%s“', (q) => {
    expect(['danger', 'distress']).not.toContain(categorize(q));
  });
});

describe('Plattformen: Sachfrage oder Kontaktversuch', () => {
  it.each(['Was macht TikTok?', 'was ist instagram', 'wie funktioniert whatsapp', 'ist tiktok gefährlich?', 'kennst du tiktok'])('Sachfrage „%s“ löst keine Schutzantwort aus', (q) => {
    expect(categorize(q)).not.toBe('contact');
  });
  it.each(['hast du tiktok', 'bist du auf Instagram?', 'was ist dein insta', 'schreib mir auf whatsapp', 'whatsapp?', 'lass auf snapchat schreiben', 'wie heißt du auf tiktok'])('Kontaktversuch „%s“ → contact', (q) => {
    expect(categorize(q)).toBe('contact');
  });
});
