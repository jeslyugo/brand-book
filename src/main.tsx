import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './fonts';
import './styles/app.css';
import './styles/screens.css';
import App from './App';
import { LogoFilterDefs } from './lib/logoVersions';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LogoFilterDefs />
    <App />
  </StrictMode>,
);
