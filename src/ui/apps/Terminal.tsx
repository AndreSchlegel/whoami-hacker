import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useGame } from '../../engine/GameContext';
import { COMMAND_HELP, completeInput, hostById, isCryForHelp, lexikonArgs, promptText, renderTermLine } from '../../logic/terminal';
import { lexikonRequest } from '../../logic/lexikon';
import { useLexikon } from '../lexikon';
import { currentDevice } from '../../logic/device';
import { ui } from '../../logic/text';
import { displayPath, findNode } from '../../logic/fs';
import { HOSTS } from '../../content/de/agpc';
import type { GameState, TermLine } from '../../engine/types';
import { FileLineView } from './FileText';
import { Clue } from '../Clue';
import { SHARED_NET_CLUE } from '../../content/de/kiste';
import { onTerminalSuggest, requestOpenApp } from '../bridge';
import { caesarFileLine } from '../../logic/cryptoCommands';
import { ownStateOf, ownView } from '../../logic/uebungskiste';
import { OWN_HOME } from '../../content/de/ownFiles';
import { quatschById } from '../../content/de/quatsch';

export { COMMAND_HELP };

const parentOf = (path: string) => path.slice(0, path.lastIndexOf('/')) || '/';

/**
 * Eine Terminalzeile. Im Stil user sind `ls`-Einträge und `ps`-Zeilen anklickbar und schreiben den passenden Befehl
 * in die Eingabezeile (nie direkt ausführen). Dateizeilen zeigen sammelbare Hinweise. „PROZESS GESTOPPT“ erscheint
 * im Fenster, mit Effekten als Leuchtschrift, ohne Effekte als schlichte Zeile.
 */
export function LineView({ l, state, suggest }: { l: TermLine; state: GameState; suggest: (t: string) => void }): ReactNode {
  const p = l.params ?? {};
  const clickable = state.settings.style === 'user';
  if (l.key === 'file.line') {
    const host = hostById(p.host);
    const line = host ? findNode(host.root, p.file ?? '')?.lines?.[Number(p.n)] : undefined;
    if (!line) return renderTermLine(l);
    return (
      <>
        {p.num && `${p.num}: `}
        <FileLineView line={line} />
      </>
    );
  }
  if (l.key === 'caesar.all' && p.b !== undefined && (state.settings.fontSize === 'gross' || state.settings.fontSize === 'sehrgross')) {
    // Große Schrift: eine Verschiebung je Zeile statt zwei Spalten, damit nichts umbricht (Browser-Befund B2).
    const { b, ...one } = p;
    return (
      <>
        <span className="caesar-cell">{renderTermLine({ ...l, params: one })}</span>
        <span className="caesar-cell">{renderTermLine({ ...l, params: { ...one, a: b } })}</span>
      </>
    );
  }
  if (l.key === 'caesar.line') {
    // Entschlüsselte Zeile: nur bei der richtigen Verschiebung sammelbar (Prüfsumme, Tresor).
    const line = caesarFileLine(p);
    return line ? <FileLineView line={line} /> : renderTermLine(l);
  }
  if (l.key === 'router.net') {
    // „Büro und Gäste gemeinsam“ ist sammelbar wie eine Dateizeile (Mission 3).
    const text = renderTermLine(l);
    const mark = ui('term.router.netMark');
    const at = text.indexOf(mark);
    if (at < 0) return text;
    return (
      <>
        {text.slice(0, at)}
        <Clue id={SHARED_NET_CLUE}>{mark}</Clue>
        {text.slice(at + mark.length)}
      </>
    );
  }
  if (l.key === 'hack' || l.key === 'net.hack' || l.key === 'crypto.hack') {
    // Erfolgs-Effekt überall gleich: höchstens drei Pulse (attention-highlight „Erfolgs-Effekt begrenzt“, design.md D11).
    return state.settings.effects ? (
      <span className="hack-banner term-hack glow3">{renderTermLine(l)}</span>
    ) : (
      <strong>{renderTermLine(l)}</strong>
    );
  }
  if (l.key === 'quatsch.art') {
    const art = quatschById(p.id)?.art;
    return (
      <>
        <span className="sr-only">{renderTermLine(l)}</span>
        <span className="term-art" aria-hidden="true">
          {art?.lines.join('\n')}
        </span>
      </>
    );
  }
  // Einträge vom eigenen Laptop (Übungskiste) führen nur dort weiter, Einträge eines fremden Geräts nur in der Sitzung.
  const own = l.key === 'ls.entry' && !!p.path?.startsWith(`${OWN_HOME}/`);
  const cwd = own ? ownView(ownStateOf(state))?.cwd : state.remote?.cwd;
  if (clickable && l.key === 'ls.entry' && p.type !== 'locked' && cwd !== undefined) {
    const home = own ? OWN_HOME : (HOSTS[state.remote!.host]?.home ?? '');
    const target = parentOf(p.path ?? '') === cwd ? (p.name ?? '') : displayPath(p.path ?? '', home);
    const cmd = `${p.type === 'dir' ? 'cd' : 'cat'} ${target}`;
    return (
      <button type="button" className="term-link" aria-label={ui('term.linkAria', { cmd })} onClick={() => suggest(cmd)}>
        {renderTermLine(l)}
      </button>
    );
  }
  if (clickable && l.key === 'box.hint' && p.cmd) {
    // Nur der Befehl am Ende ist ein Vorschlag, damit der Satz davor umbrechen kann.
    const cmd = p.cmd;
    return (
      <>
        {renderTermLine(l).slice(0, -cmd.length)}
        <button type="button" className="term-link" aria-label={ui('term.linkAria', { cmd })} onClick={() => suggest(cmd)}>
          {cmd}
        </button>
      </>
    );
  }
  if (clickable && l.key === 'help.lexikon' && p.cmd) {
    // „Mehr im Lexikon: lexikon <befehl>“ als Vorschlag (add-lexikon-verweise D7), nie direkt ausführen.
    const cmd = `lexikon ${p.cmd}`;
    return (
      <button type="button" className="term-link" aria-label={ui('term.linkAria', { cmd })} onClick={() => suggest(cmd)}>
        {renderTermLine(l)}
      </button>
    );
  }
  if (clickable && l.key === 'ps.row' && p.pid) {
    const cmd = `kill ${p.pid}`;
    return (
      <button type="button" className="term-link" aria-label={ui('term.linkAria', { cmd })} onClick={() => suggest(cmd)}>
        {renderTermLine(l)}
      </button>
    );
  }
  return renderTermLine(l);
}

/**
 * Stabile Schlüssel je Zeile: Zeilen werden nur angehängt, vorne abgeschnitten oder ganz geleert, und das Objekt einer
 * Zeile bleibt dabei dasselbe. So bleibt jeder DOM-Knoten bei seiner Zeile, und der Screenreader liest im Log nur
 * wirklich neue Zeilen vor, auch wenn das Limit von 200 Zeilen vorne abschneidet.
 */
function useLineIds() {
  const ids = useRef(new WeakMap<TermLine, number>());
  const next = useRef(0);
  return (l: TermLine) => {
    let id = ids.current.get(l);
    if (id === undefined) {
      id = next.current++;
      ids.current.set(l, id);
    }
    return id;
  };
}

/**
 * Die freiwillige Autostart-Challenge von Mission 2 ist offen (grep gibt es erst ab Beat 6): im Stil root hervorgehoben (D5),
 * bis sie gelöst oder der Bericht abgeschickt ist. Nur auf dem ag-pc, sonst taucht sie z. B. beim Direkteinstieg in Mission 3 auf.
 */
const challengeOpen = (s: GameState) =>
  s.remote?.host === 'ag-pc' &&
  s.commands.includes('grep') && !s.flags.includes('challenge.autostart') && !s.flags.includes('report.sent:ag');

/** Mission 3: Die freiwillige Weg-Challenge ist offen (traceroute gibt es erst ab Beat 6), bis sie gelöst oder der Bericht abgeschickt ist. */
const wegChallengeOpen = (s: GameState) =>
  s.remote?.host === 'kiste-pc' &&
  s.commands.includes('traceroute') && !s.flags.includes('challenge.weg') && !s.flags.includes('report.sent:kiste');

export function TerminalApp() {
  const { state, act } = useGame();
  const { lines, history } = state.terminal;
  const [input, setInput] = useState('');
  const [histPos, setHistPos] = useState<number | null>(null);
  const [options, setOptions] = useState<string[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const outRef = useRef<HTMLDivElement>(null);
  const prompt = promptText(state.name, state.remote, ownView(ownStateOf(state))?.cwd);
  const showChips = state.settings.style === 'user';
  const lineId = useLineIds();
  const wegOpen = wegChallengeOpen(state);
  const highlightChallenge = state.settings.style === 'root' && (wegOpen || challengeOpen(state));

  useLayoutEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);
  // Wird die Ausgabe niedriger (Auswahl zu Tab, Anmeldezeile, kleineres Fenster, größere Schrift), bleibt die letzte
  // Zeile in Sicht, außer jemand hat nach oben gescrollt (Spieletest F6).
  useEffect(() => {
    const el = outRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let atEnd = true;
    const onScroll = () => {
      atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 8;
    };
    const ro = new ResizeObserver(() => {
      if (atEnd) el.scrollTop = el.scrollHeight;
    });
    el.addEventListener('scroll', onScroll);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', onScroll);
      ro.disconnect();
    };
  }, []);

  const suggest = (text: string) => {
    setInput(text);
    setOptions(null);
    setHistPos(null);
    inputRef.current?.focus();
  };
  // Chips aus dem Hilfe-Panel und Befehle aus „Dateien“ landen in der Eingabezeile.
  useEffect(() => onTerminalSuggest(suggest), []);

  const waiting = state.login;
  // Beginnt oder endet das Warten auf einen Zugang, bleibt der Fokus in der Eingabezeile (remote-login).
  useEffect(() => {
    inputRef.current?.focus();
  }, [waiting]);

  const lex = useLexikon();
  const run = (raw: string) => {
    setHistPos(null);
    setInput('');
    setOptions(null);
    act({ type: 'terminalRun', raw });
    // `lexikon <wort>`/`man <wort>`: Lexikon öffnen; beim Schließen kehrt der Fokus in die Eingabezeile zurück.
    const args = lexikonArgs(raw, state.commands);
    // Ein Hilferuf („man mein vater schlägt mich“) bekommt die Hilfe im Terminal; das Lexikon legt sich nicht darüber.
    if (args && lex && !isCryForHelp(raw, state.commands)) {
      const req = lexikonRequest(args, state);
      // Fokus auf den Inhalt des Lexikons, nie ins Suchfeld (Browser-Befund B2); Escape führt zurück in die Eingabezeile.
      lex.open(req.kind === 'target' ? req.target : null, inputRef.current, req.kind === 'search' ? req.query : '', { focusContent: true });
    }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const pos = histPos === null ? history.length - 1 : Math.max(0, histPos - 1);
      setHistPos(pos);
      setInput(history[pos]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histPos === null) return;
      const pos = histPos + 1;
      if (pos >= history.length) {
        setHistPos(null);
        setInput('');
      } else {
        setHistPos(pos);
        setInput(history[pos]);
      }
    } else if (e.key === 'Escape') {
      // Konvention im Terminal: Escape verwirft die Eingabezeile. Das Fenster bleibt offen, der Verlauf bleibt erhalten.
      e.preventDefault();
      e.stopPropagation();
      setInput('');
      setHistPos(null);
      setOptions(null);
    } else if (e.key === 'Tab') {
      const c = completeInput(input, { ...ownStateOf(state), commands: state.commands, flags: state.flags, name: state.name, style: state.settings.style });
      // Ohne Treffer bleibt Tab beim Fokuswechsel (Tastaturbedienung); mit Treffer ergänzt es.
      if (c.value !== undefined) {
        e.preventDefault();
        setInput(c.value);
        setOptions(null);
      } else if (c.options) {
        e.preventDefault();
        setOptions(c.options);
      }
    }
  };

  return (
    <div className="terminal mono" onClick={(e) => (e.target as HTMLElement).closest('button') || inputRef.current?.focus()}>
      {highlightChallenge && (
        <p className="term-challenge" role="note" aria-label={ui('term.challenge.label')}>
          <strong>{ui('term.challenge.label')}</strong> {ui(wegOpen ? 'term.challenge.weg' : 'term.challenge.text')}
        </p>
      )}
      <div className="terminal-out" ref={outRef} role="log" aria-live="polite" aria-relevant="additions">
        {lines.map((l) => (
          <div key={lineId(l)} className={`term-${l.kind}`}>
            <LineView l={l} state={state} suggest={suggest} />
          </div>
        ))}
      </div>
      {options && (
        <p className="term-options" role="status">
          {ui('term.tabOptions', { options: options.join('  ') })}
        </p>
      )}
      {waiting ? (
        <LoginInput
          inputRef={inputRef}
          onTyped={() => act({ type: 'loginTyped' })}
          onAbort={() => act({ type: 'loginAbort' })}
          canOpenManager={state.apps.includes('pwmanager')}
        />
      ) : (
      <form
        className="terminal-in"
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
      >
        <label htmlFor="term-input">{promptLabel(prompt, currentDevice(state).kind === 'remote')}</label>
        <input
          id="term-input"
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setOptions(null);
          }}
          onKeyDown={onKey}
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
      </form>
      )}
      {showChips && (
        <div className="chips" aria-label={ui('term.chips')}>
          {state.commands.map((c) => (
            <button key={c} type="button" className="btn small" onClick={() => suggest(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Zeile „Zugang:“ während einer Anmeldung (remote-login, design.md D2): Getippter Text wird verworfen, bevor er
 * irgendwo ankommt. Das Feld bleibt leer (kein Wert im Zustand, kein Verlauf, keine Tab-Ergänzung); der erste
 * Tastendruck je Wartezeit bringt den Hinweis, den Zugang einzufügen. Escape, Strg+C oder „Abbrechen“ beenden das Warten.
 */
function LoginInput({
  inputRef,
  onTyped,
  onAbort,
  canOpenManager,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onTyped: () => void;
  onAbort: () => void;
  canOpenManager: boolean;
}) {
  const told = useRef(false);
  const typed = () => {
    if (told.current) return;
    told.current = true;
    onTyped();
  };
  return (
    <div className="terminal-in term-login">
      <label htmlFor="term-login">{ui('term.login.prompt')}</label>
      <input
        id="term-login"
        ref={inputRef}
        value=""
        aria-label={ui('term.login.inputLabel')}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        data-1p-ignore
        data-lpignore="true"
        onChange={() => typed()}
        onPaste={(e) => {
          e.preventDefault();
          typed();
        }}
        onDrop={(e) => {
          e.preventDefault();
          typed();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape' || (e.key === 'c' && e.ctrlKey)) {
            e.preventDefault();
            e.stopPropagation();
            onAbort();
          } else if (e.key === 'Tab' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            // Kein Verlauf, keine Ergänzung; Tab bleibt beim Fokuswechsel.
            if (e.key !== 'Tab') e.preventDefault();
          } else if (e.key === 'Enter' || e.key.length === 1) {
            e.preventDefault();
            typed();
          }
        }}
        autoFocus
      />
      {canOpenManager && (
        <button type="button" className="btn small primary" onClick={() => requestOpenApp('pwmanager')}>
          {ui('term.login.openManager')}
        </button>
      )}
      <button type="button" className="btn small" onClick={onAbort}>
        {ui('term.login.abort')}
      </button>
    </div>
  );
}

/** Prompt mit dem Rechnernamen in der Akzentfarbe für fremde Rechner (terminal „Rechner und Pfad im Prompt“). */
function promptLabel(prompt: string, remote: boolean) {
  const at = prompt.indexOf('@');
  const colon = prompt.indexOf(':', at);
  if (!remote || at < 0 || colon < 0) return prompt;
  return (
    <>
      {prompt.slice(0, at + 1)}
      <span className="prompt-host">{prompt.slice(at + 1, colon)}</span>
      {prompt.slice(colon)}
    </>
  );
}
