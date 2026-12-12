import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useGame } from '../../engine/GameContext';
import { completeCommand, parseCommand } from '../../logic/terminal';

export const COMMAND_HELP: Record<string, string> = {
  help: 'zeigt alle Befehle, die du schon kannst',
  whoami: 'zeigt, wer du bist (Englisch: „Wer bin ich?“)',
  clear: 'leert das Terminal',
};

interface Line {
  kind: 'in' | 'out' | 'err';
  text: string;
}

const WELCOME: Line[] = [
  { kind: 'out', text: 'NEON-Terminal v0.1 – tipp „help“ für eine Liste der Befehle.' },
];

export function TerminalApp() {
  const { state, act, emit } = useGame();
  const [lines, setLines] = useState<Line[]>(WELCOME);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histPos, setHistPos] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const prompt = `${state.name ?? 'gast'}@neon:~$`;
  const showChips = state.settings.style === 'user';

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [lines]);

  const run = (raw: string) => {
    const parsed = parseCommand(raw, state.commands);
    const echo: Line = { kind: 'in', text: `${prompt} ${raw}` };
    if (raw.trim()) setHistory((h) => [...h, raw]);
    setHistPos(null);
    setInput('');

    if (parsed.kind === 'empty') return setLines((l) => [...l, echo]);
    if (parsed.kind === 'unknown') {
      act({ type: 'fail' });
      const text = parsed.suggestion
        ? `Diesen Befehl kenne ich nicht: ${parsed.input}. Meintest du „${parsed.suggestion}“?`
        : `Diesen Befehl kenne ich nicht: ${parsed.input}. Tipp „help“ für eine Liste.`;
      return setLines((l) => [...l, echo, { kind: 'err', text }]);
    }
    switch (parsed.cmd) {
      case 'clear':
        setLines([]);
        break;
      case 'help':
        setLines((l) => [
          ...l,
          echo,
          ...state.commands.map((c): Line => ({ kind: 'out', text: `  ${c.padEnd(8)} ${COMMAND_HELP[c] ?? ''}` })),
        ]);
        break;
      case 'whoami': {
        const out: Line[] = [{ kind: 'out', text: state.name ?? 'gast' }];
        if (!state.flags.includes('terminal:whoami')) out.push({ kind: 'out', text: 'Willkommen bei NEON.' });
        setLines((l) => [...l, echo, ...out]);
        break;
      }
    }
    emit(`terminal:${parsed.cmd}`);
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
    } else if (e.key === 'Tab') {
      const c = completeCommand(input, state.commands);
      if (c) {
        e.preventDefault();
        setInput(c);
      }
    }
  };

  return (
    <div className="terminal mono" onClick={() => inputRef.current?.focus()}>
      <div className="terminal-out" role="log" aria-live="polite" aria-relevant="additions">
        {lines.map((l, i) => (
          <div key={i} className={`term-${l.kind}`}>
            {l.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <form
        className="terminal-in"
        onSubmit={(e) => {
          e.preventDefault();
          run(input);
        }}
      >
        <label htmlFor="term-input">{prompt}</label>
        <input
          id="term-input"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKey}
          autoComplete="off"
          spellCheck={false}
          autoFocus
        />
      </form>
      {showChips && (
        <div className="chips" aria-label="Befehlsvorschläge">
          {state.commands.map((c) => (
            <button
              key={c}
              type="button"
              className="btn small"
              onClick={() => {
                setInput(c);
                inputRef.current?.focus();
              }}
            >
              {c}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
