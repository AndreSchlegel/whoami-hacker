import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GameProvider } from './engine/GameContext';
import { App } from './ui/App';
import { ErrorBoundary } from './ui/ErrorBoundary';
import { applyTheme } from './ui/theme';
import './ui/styles.css';
import './ui/arcade/arcade.css';
import './ui/arcade/quick.css';
import './ui/arcade/labor.css';

applyTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <GameProvider>
        <App />
      </GameProvider>
    </ErrorBoundary>
  </StrictMode>,
);
