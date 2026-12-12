import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useGame } from '../../engine/GameContext';
import { COMMAND_HELP, completeCommand, renderTermLine } from '../../logic/terminal';
import { ui } from '../../logic/text';

export { COMMAND_HELP };

export function TerminalApp() {
  const { state, act } = useGame();
  const { lines, history } = state.terminal;
  const [input, setInput] = useState('');
  const [histPos, setHistPos] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const prompt = `${state.name ?? ui('common.default')}@neon:~$`;
  const showChips = state.settings.style === 'user';

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [lines]);

  const run = (raw: string) => {
    setHistPos(null);
    setInput('');
    act({ type: 'terminalRun', raw });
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
          // Zeilen werden nur angehängt oder ganz geleert; der Index ist je Zeile stabil, solange das Limit nicht abschneidet.
          <div key={`${i}:${l.key}`} className={`term-${l.kind}`}>
            {renderTermLine(l)}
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
        <div className="chips" aria-label={ui('term.chips')}>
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
