import base from '../tailwind.config.js';

// Harness-only Tailwind config. It scans dev/ as well as src/, so harness-only
// classes exist without the popup build ever reading dev/ (ticket #2 isolation).
export default {
  ...base,
  content: {
    relative: true,
    files: ['./index.html', './**/*.{js,jsx}', '../src/**/*.{js,jsx}', '../index.html'],
  },
};
