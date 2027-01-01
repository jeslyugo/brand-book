import { StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts';
import './styles/app.css';
import './styles/screens.css';
import App from './App';
import { LogoFilterDefs } from './lib/logoVersions';

function show(screen: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <LogoFilterDefs />
      {screen}
    </StrictMode>,
  );
}

// /preview: a made-up client, no sign-in and no saving. Only in `npm run dev`; builds drop it.
if (import.meta.env.DEV && window.location.pathname === '/preview') {
  void import('./dev/Preview').then(({ Preview }) => show(<Preview />));
} else {
  show(<App />);
}
