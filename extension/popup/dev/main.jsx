import React from 'react';
import { createRoot } from 'react-dom/client';
import '../src/index.css';
import { STATES, StateIndex } from './states';

const requested = new URLSearchParams(window.location.search).get('state');
const state = STATES.find((entry) => entry.name === requested);

const root = createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {state ? (
      state.render()
    ) : requested ? (
      <p data-harness-error className="p-4 text-body text-clay">
        Unknown state: {requested}
      </p>
    ) : (
      <StateIndex />
    )}
  </React.StrictMode>
);
