// ============================================================================
// FRONTEND (the app) ENTRY POINT: http://localhost:5173
// ============================================================================
// Loads the design tokens and global styles, then mounts <App /> into index.html's #root.
// Map of client/src:
//   App.jsx            session flow: sign in -> add a business -> verify -> its office
//   components/        one folder per component (Name.jsx + Name.css)
//   pages/             the panels of the seven rooms (Briefing, Prompts...)
//   lib/office*.js     the three.js 3D office (built from shapes, no model files)
//   services/api.js    every call to the Express API
//   styles/tokens.css  colours, type, spacing (the only place for raw values)
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/global.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
