import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { GameProvider } from './engine/GameContext';
import { App } from './ui/App';
import { applyTheme } from './ui/theme';
import './ui/styles.css';

applyTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <GameProvider>
      <App />
    </GameProvider>
  </StrictMode>,
);
