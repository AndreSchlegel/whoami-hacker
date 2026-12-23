import { useEffect, useRef, useState } from 'react';
import { revealWithin } from '../scrollWithin';
import { useGame } from '../../engine/GameContext';
import type { PageId } from '../../engine/types';
import { Clue } from '../Clue';
import { AppIcon } from '../AppIcon';
import { useT } from '../useT';
import { ui } from '../../logic/text';
import { HIDDEN_WORD, PAGE_URLS, TEAM } from '../../content/de/world';
import { KISTE_WOCHE } from '../../content/de/kiste';
import { PEOPLE, type PersonId } from '../../content/de/people';
import { Avatar } from '../Avatar';
import { CameraMark } from '../art/CameraMark';
import { KisteHeader, KisteMark, WeekArt } from '../art/Kiste';
import { LazyArt } from '../art/LazyArt';
import { NeonHeader } from '../art/NameArt';

export { PAGE_URLS };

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
    case 'kiste-home':
      return <KisteHome />;
  }
}

/** Webseite des Jugendtreffs (Mission 3): erreichbar erst nach dem DNS-Fix. Programm aus der Datei des kiste-pc. */
function KisteHome() {
  return (
    <article className="site kiste-site">
      <header className="site-header">
        <span className="logo kiste-logo">
          <KisteMark /> Die Kiste
        </span>
      </header>
      <KisteHeader />
      <h1>{ui('site.kiste.title')}</h1>
      <p>{ui('site.kiste.text')}</p>
      <h2>{ui('site.kiste.week')}</h2>
      <ul className="kiste-week">
        {KISTE_WOCHE.map((w) => (
          <li key={w.day}>
            <WeekArt icon={w.icon} />
            <span>
              <strong>{w.day}</strong>
              <span className="sr-only">: </span>
              <span>{w.what}</span>
            </span>
          </li>
        ))}
      </ul>
      <footer className="muted small">{ui('site.kiste.footer')}</footer>
    </article>
  );
}

function NeonHome({ navigate }: { navigate: (p: PageId) => void }) {
  const { state, act, emit } = useGame();
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  // Die Rückmeldung steht unter dem Knopf, manchmal unter der Kante: ins Bild holen.
  useEffect(() => {
    if (feedback && feedbackRef.current) revealWithin(feedbackRef.current);
  }, [feedback, state.puzzle?.fails]);
  const solved = state.flags.includes('puzzle.solved:hidden-word');
  const style = state.settings.style;

  const check = () => {
    const a = answer.trim().toLowerCase();
    if (a === HIDDEN_WORD) {
      setFeedback(null);
      emit('puzzle.solved:hidden-word');
    } else {
      act({ type: 'fail' });
      setFeedback(a ? ui('site.home.wrong', { answer: answer.trim() }) : ui('site.home.empty'));
    }
  };

  return (
    <article className="site neon-site">
      <header className="site-header">
        <span className="logo">
          <AppIcon app="neon" plain /> NEON
        </span>
        <button className="link-btn" onClick={() => navigate('neon-team')}>
          {ui('site.team')}
        </button>
      </header>
      <NeonHeader />
      <h1>{ui('site.home.title')}</h1>
      <p>{ui('site.home.p1')}</p>
      <p className="hidden-word" aria-hidden={!solved}>
        {HIDDEN_WORD}
      </p>
      <p>{ui('site.home.p2')}</p>
      <section className="riddle">
        <h2>{ui('site.home.riddle')}</h2>
        <p>{ui('site.home.riddleText')}</p>
        {style === 'user' && <p className="muted">{ui('site.home.riddleTip')}</p>}
        {solved ? (
          <p className="success">{ui('site.home.solved')}</p>
        ) : (
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
          >
            <label htmlFor="riddle-answer" className="sr-only">
              {ui('site.home.answer')}
            </label>
            <input id="riddle-answer" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder={ui('site.home.placeholder')} autoComplete="off" />
            <button className="btn primary" type="submit">
              {ui('common.check')}
            </button>
          </form>
        )}
        {feedback && (
          <p ref={feedbackRef} className="error" role="alert">
            ✖ {feedback}
          </p>
        )}
      </section>
    </article>
  );
}

/** Figurenzeichen zum Namen, dieselben wie im Chat. Ein Bild beweist nichts: Der Hinweis zum Prüfcode steht direkt darüber. */
const TEAM_PERSON: Record<(typeof TEAM)[number]['name'], PersonId> = { Nyx: 'nyx', Pixel: 'pixel', Kiwi: 'kiwi', Raptor: 'raptor' };

function NeonTeam({ navigate }: { navigate: (p: PageId) => void }) {
  return (
    <article className="site neon-site">
      <header className="site-header">
        <button className="link-btn logo" onClick={() => navigate('neon-home')}>
          <AppIcon app="neon" plain /> NEON
        </button>
        <span>{ui('site.team')}</span>
      </header>
      <h1>{ui('site.team.title')}</h1>
      <p>{ui('site.team.text')}</p>
      <table className="team">
        <thead>
          <tr>
            <th>{ui('site.team.name')}</th>
            <th>{ui('site.team.area')}</th>
            <th>{ui('site.team.code')}</th>
          </tr>
        </thead>
        <tbody>
          {TEAM.map((m) => (
            <tr key={m.name}>
              <td>
                <span className="team-name">
                  <Avatar avatar={PEOPLE[TEAM_PERSON[m.name]].avatar} colorVar={`--c-p-${TEAM_PERSON[m.name]}`} />
                  {m.name}
                </span>
              </td>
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
        <span className="logo">
          <CameraMark />
          {ui('site.foto.logo')}
        </span>
        <span className="badge warn">{ui('site.foto.badge')}</span>
        <button className="link-btn" onClick={() => navigate('fotobox-login')}>
          {ui('site.foto.login')}
        </button>
      </header>
      <div className="profile-head">
        <div className="profile-avatar" aria-hidden="true">
          <LazyArt>{({ BallArt }) => <BallArt />}</LazyArt>
        </div>
        <div>
          <h1>friedrich.sonnberg</h1>
          <p>
            {ui('site.foto.bio1')}
            <Clue id="verein">{ui('site.foto.club')}</Clue>
            {ui('site.foto.bio2')}
            <Clue id="schule">{ui('site.foto.school')}</Clue>
          </p>
          <p className="muted">{ui('site.foto.test')}</p>
        </div>
      </div>
      <div className="posts">
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            <LazyArt>{({ PhotoArt }) => <PhotoArt id="schlaf" />}</LazyArt>
          </div>
          <figcaption>
            {ui('site.foto.post1a')}
            <Clue id="kruemel">{ui('site.foto.post1b')}</Clue>
            {ui('site.foto.post1c')}
          </figcaption>
        </figure>
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            <LazyArt>{({ PhotoArt }) => <PhotoArt id="einzug" />}</LazyArt>
          </div>
          <figcaption>
            <Clue id="einzug">{ui('site.foto.post2a')}</Clue>
            {ui('site.foto.post2b')}
            <span className="muted">{ui('site.foto.post2c')}</span>
          </figcaption>
        </figure>
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            <LazyArt>{({ PhotoArt }) => <PhotoArt id="pizza" />}</LazyArt>
          </div>
          <figcaption>
            <Clue id="pizza">{ui('site.foto.post3a')}</Clue>
            {ui('site.foto.post3b')}
            <span className="muted">{ui('site.foto.post3c')}</span>
          </figcaption>
        </figure>
        <figure className="post">
          <div className="post-img" aria-hidden="true">
            <LazyArt>{({ PhotoArt }) => <PhotoArt id="torte" />}</LazyArt>
          </div>
          <figcaption>
            {ui('site.foto.post4a')}
            <Clue id="geburtstag">{ui('site.foto.post4b')}</Clue>
            {ui('site.foto.post4c')}
            <span className="muted">{ui('site.foto.post4d')}</span>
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
          {ui('site.foto.logo')}
        </button>
        <span className="badge warn">{ui('site.foto.badge')}</span>
      </header>
      <h1>{ui('site.login.title')}</h1>
      {success ? (
        <p className="success big">{ui('site.login.success')}</p>
      ) : (
        <form
          className="login"
          onSubmit={(e) => {
            e.preventDefault();
            act({ type: 'attemptPassword', candidate: value });
          }}
        >
          <label>
            {ui('site.login.user')}
            <input value="friedrich.sonnberg" readOnly />
          </label>
          <label>
            {ui('site.login.pass')}
            <input value={value} maxLength={100} onChange={(e) => setValue(e.target.value)} autoComplete="off" spellCheck={false} />
          </label>
          <button className="btn primary" type="submit">
            {ui('site.foto.login')}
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
