import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';

(window as unknown as { __IELTS_PILOT_READY__?: boolean }).__IELTS_PILOT_READY__ = true;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
