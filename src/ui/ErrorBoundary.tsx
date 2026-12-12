import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearLocal } from '../engine/persistence';
import { ui } from '../logic/text';

interface Props {
  children: ReactNode;
  /** Lädt die Seite neu (in Tests ersetzbar). */
  onReload?: () => void;
}

interface State {
  failed: boolean;
  confirming: boolean;
}

/** Fängt Darstellungsfehler ab, damit ein kaputter Spielstand nicht zum weißen Bildschirm ohne Ausweg wird. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, confirming: false };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Darstellungsfehler', error, info.componentStack);
  }

  private reload = () => (this.props.onReload ?? (() => window.location.reload()))();

  private wipe = () => {
    clearLocal();
    this.reload();
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="app">
        <section className="start" role="alert">
          <h1 className="title">{ui('error.title')}</h1>
          <p className="subtitle">{ui('error.text')}</p>
          {this.state.confirming ? (
            <div className="start-menu">
              <p>{ui('error.confirm')}</p>
              <button className="btn danger" onClick={this.wipe}>
                {ui('settings.deleteYes')}
              </button>
              <button className="btn" onClick={() => this.setState({ confirming: false })}>
                {ui('common.cancel')}
              </button>
            </div>
          ) : (
            <nav className="start-menu" aria-label={ui('error.nav')}>
              <button className="btn primary" onClick={this.reload}>
                {ui('error.reload')}
              </button>
              <button className="btn danger" onClick={() => this.setState({ confirming: true })}>
                {ui('settings.delete')}
              </button>
            </nav>
          )}
        </section>
      </div>
    );
  }
}
