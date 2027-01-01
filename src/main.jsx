import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fredoka';
import './styles.css';
import App from './App.jsx';

// Android enlarges every text by the phone's own font size. The speech bubble has a fixed place in the
// drawing, so styles.css takes this back there. 17 is the font size of the body.
const textZoom = parseFloat(getComputedStyle(document.body).fontSize) / 17 || 1;
document.documentElement.style.setProperty('--text-zoom', textZoom);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
