import { Component, type ErrorInfo, type ReactNode } from 'react';
import { clearLocal } from '../engine/persistence';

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
          <h1 className="title">Hoppla, da ist etwas schiefgelaufen</h1>
          <p className="subtitle">
            Das ist nicht deine Schuld. Versuch es zuerst mit „Zurück zum Start“, dein Spielstand bleibt dabei erhalten.
            Wenn der Fehler danach wieder auftaucht, kannst du den Spielstand löschen und neu anfangen.
          </p>
          {this.state.confirming ? (
            <div className="start-menu">
              <p>Dein Spielstand auf diesem Gerät wird dabei gelöscht. Das lässt sich nicht rückgängig machen.</p>
              <button className="btn danger" onClick={this.wipe}>
                Ja, löschen
              </button>
              <button className="btn" onClick={() => this.setState({ confirming: false })}>
                Abbrechen
              </button>
            </div>
          ) : (
            <nav className="start-menu" aria-label="Fehlerseite">
              <button className="btn primary" onClick={this.reload}>
                Zurück zum Start
              </button>
              <button className="btn danger" onClick={() => this.setState({ confirming: true })}>
                Spielstand löschen
              </button>
            </nav>
          )}
        </section>
      </div>
    );
  }
}
