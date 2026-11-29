import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './App';
import { applyThemeToDocument, loadCachedTheme } from './utils/themes';
import './index.css';
import './styles/theme-vars.css';

// Apply cached theme immediately before React mounts to prevent flicker
applyThemeToDocument(loadCachedTheme().theme);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
