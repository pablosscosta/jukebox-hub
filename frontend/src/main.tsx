import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
// Fonts served by the app itself (no request to Google), only the weights the CSS uses. Removing one
// makes the browser fake that weight, so check index.css first.
import '@fontsource/inter/400.css'; // body text
import '@fontsource/inter/600.css'; // buttons, song titles, strong
import '@fontsource/bricolage-grotesque/600.css'; // h2
import '@fontsource/bricolage-grotesque/700.css'; // h1 and the brand name
import App from './App.tsx';
import './index.css';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element #root not found in index.html');
}

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
