import { useState } from 'react';
import { useGame } from '../../engine/GameContext';
import type { PageId } from '../../engine/types';
import { Clue } from '../Clue';
import { useT } from '../useT';

export const PAGE_URLS: Record<PageId, string> = {
  'neon-home': 'neon-kollektiv.example',
  'neon-team': 'neon-kollektiv.example/team',
  'fotobox-mika': 'uebung.neon-kollektiv.example/fotobox/mika.sonnberg',
  'fotobox-login': 'uebung.neon-kollektiv.example/fotobox/login',
};

export function PageView({ page, navigate }: { page: PageId; navigate: (p: PageId) => void }) {
  switch (page) {
    case 'neon-home':
      return <NeonHome navigate={navigate} />;
    case 'neon-team':
      return <NeonTeam navigate={navigate} />;
    case 'fotobox-mika':
      return <FotoboxProfile navigate={navigate} />;
    case 'fotobox-login':
      return <FotoboxLogin navigate={navigate} />;
  }
}

function NeonHome({ navigate }: { navigate: (p: PageId) => void }) {
  const { state, act, emit } = useGame();
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const solved = state.flags.includes('puzzle.solved:hidden-word');
  const style = state.settings.style;

  const check = () => {
    const a = answer.trim().toLowerCase();
    if (a === 'whoami') {
      setFeedback(null);
      emit('puzzle.solved:hidden-word');
    } else {
      act({ type: 'fail' });
      setFeedback(a ? `„${answer.trim()}“ ist nicht das versteckte Wort. Schau noch genauer hin!` : 'Gib zuerst ein Wort ein.');
    }
  };

  return (
    <article className="site neon-site">
      <header className="site-header">
        <span className="logo">◆ NEON</span>
        <button className="link-btn" onClick={() => navigate('neon-team')}>
          Team
        </button>
      </header>
      <h1>Wir sind NEON.</h1>
      <p>
        Wir sind Jugendliche, die Technik verstehen wollen – und anderen helfen, sicher im Netz zu sein. Wir hacken nur mit
        Erlaubnis und melden, was wir finden.
      </p>
      <p className="hidden-word" aria-hidden={!solved}>
        whoami
      </p>
      <p>
        Wir schreiben niemanden ungefragt an. Wer mitmachen will, löst unser offenes Rätsel und meldet sich selbst bei uns.
      </p>
      <section className="riddle">
        <h2>Offenes Rätsel</h2>
        <p>Auf dieser Seite ist ein Wort versteckt. Finde es!</p>
        {style === 'user' && <p className="muted">Tipp: Manches sieht man erst, wenn man es markiert.</p>}
        {solved ? (
          <p className="success">✔ Gelöst! Du hast Kontakt mit NEON aufgenommen.</p>
        ) : (
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <label htmlFor="riddle-answer" className="sr-only">
              Antwort
            </label>
            <input id="riddle-answer" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Das versteckte Wort" autoComplete="off" />
            <button className="btn primary" type="submit">
              Prüfen
            </button>
          </form>
        )}
        {feedback && (
          <p className="error" role="alert">
            ✖ {feedback}
          </p>
        )}
      </section>
    </article>
  );
}

const TEAM = [
  { name: 'Nyx', code: 'NX-7-LUX', role: 'Mentor:in für Neue' },
  { name: 'Pixel', code: 'NX-3-ORB', role: 'Netzwerke' },
  { name: 'Kiwi', code: 'NX-9-ZAP', role: 'Verschlüsselung' },
  { name: 'Raptor', code: 'NX-4-MIO', role: 'Webseiten' },
];

function NeonTeam({ navigate }: { navigate: (p: PageId) => void }) {
  return (
    <article className="site neon-site">
      <header className="site-header">
        <button className="link-btn logo" onClick={() => navigate('neon-home')}>
          ◆ NEON
        </button>
        <span>Team</span>
      </header>
      <h1>Unser Team</h1>
      <p>
        Jedes Mitglied hat einen Prüfcode. So kannst du checken, ob wirklich jemand von NEON mit dir schreibt. Der Code im
        Chatprofil muss genau mit dem auf dieser Seite übereinstimmen.
      </p>
      <table className="team">
        <thead>
          <tr>
            <th>Name</th>
            <th>Bereich</th>
            <th>Prüfcode</th>
          </tr>
        </thead>
        <tbody>
          {TEAM.map((m) => (
            <tr key={m.name}>
              <td>{m.name}</td>
              <td>{m.role}</td>
              <td className="mono">{m.code}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  );
}

function FotoboxProfile({ navigate }: { navigate: (p: PageId) => void }) {
  return (
    <article className="site fotobox">
      <header className="site-header">
        <span className="logo">📷 Fotobox</span>
        <span className="badge warn">Übungsserver von NEON</span>
        <button className="link-btn" onClick={() => navigate('fotobox-login')}>
          Anmelden
        </button>
      </header>
      <div className="profile-head">
        <div className="avatar" aria-hidden="true">
          🧑
        </div>
        <div>
          <h1>mika.sonnberg</h1>
          <p>
            Mika, 15 · ⚽ <Clue id="verein">FC Neonstadt</Clue> · 🐶 Hundebesitzer:in · <Clue id="schule">Lichtenberg-Schule</Clue>
          </p>
          <p className="muted">Testkonto – Mika ist eine erfundene Person für den NEON-Aufnahmetest.</p>
        </div>
      </div>
      <div className="posts">
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            🐕💤
          </div>
          <figcaption>
            Mein <Clue id="kruemel">Krümel</Clue> pennt schon wieder 😴
          </figcaption>
        </figure>
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            🐕🎉
          </div>
          <figcaption>
            <Clue id="einzug">Heute vor 10 Jahren</Clue> ist Krümel bei uns eingezogen! 🎉 <span className="muted">· 14.03.2024</span>
          </figcaption>
        </figure>
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            🍕
          </div>
          <figcaption>
            <Clue id="pizza">Pizza</Clue>-Freitag!! 🍕 <span className="muted">· 21.06.2024</span>
          </figcaption>
        </figure>
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            🎂
          </div>
          <figcaption>
            Mein <Clue id="geburtstag">15. Geburtstag</Clue> 🎂 Danke an alle! <span className="muted">· 02.09.2024</span>
          </figcaption>
        </figure>
      </div>
    </article>
  );
}

function FotoboxLogin({ navigate }: { navigate: (p: PageId) => void }) {
  const { state, act } = useGame();
  const t = useT();
  const [value, setValue] = useState('');
  const success = state.flags.includes('login.success');
  const last = state.attempts[state.attempts.length - 1];

  return (
    <article className="site fotobox">
      <header className="site-header">
        <button className="link-btn logo" onClick={() => navigate('fotobox-mika')}>
          📷 Fotobox
        </button>
        <span className="badge warn">Übungsserver von NEON</span>
      </header>
      <h1>Anmelden</h1>
      {success ? (
        <p className="success big">✔ ZUGANG ERHALTEN – eingeloggt als mika.sonnberg</p>
      ) : (
        <form
          className="login"
          onSubmit={(e) => {
            e.preventDefault();
            act({ type: 'attemptPassword', candidate: value });
          }}
        >
          <label>
            Benutzername
            <input value="mika.sonnberg" readOnly />
          </label>
          <label>
            Passwort
            <input value={value} maxLength={100} onChange={(e) => setValue(e.target.value)} autoComplete="off" spellCheck={false} />
          </label>
          <button className="btn primary" type="submit">
            Anmelden
          </button>
          <p className="muted">{t('login.warning')}</p>
        </form>
      )}
      {!success && last && (
        <p className={last.result === 'near' ? 'warn-text' : 'error'} role="alert">
          {last.result === 'near' ? '≈' : '✖'} {last.key && <span className="mono">„{last.key}“: </span>}
          {t(`pw.${last.code}`)}
        </p>
      )}
    </article>
  );
}
