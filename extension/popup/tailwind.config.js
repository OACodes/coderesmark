/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // Tokens only. The default palette is deliberately not available: every
    // colour in the popup comes from context/ui-context.md §2.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      inherit: 'inherit',
      paper: 'var(--paper)',
      raised: 'var(--raised)',
      rule: 'var(--rule)',
      ink: {
        DEFAULT: 'var(--ink)',
        soft: 'var(--ink-soft)',
        mute: 'var(--ink-mute)',
        quiet: 'var(--ink-quiet)',
      },
      marker: {
        DEFAULT: 'var(--marker)',
        wash: 'var(--marker-wash)',
      },
      clay: 'var(--clay)',
    },
    fontFamily: {
      serif: ['Newsreader', 'Georgia', 'serif'],
      sans: ['Inter', 'system-ui', 'sans-serif'],
    },
    // context/ui-context.md §3. Sizes are absolute; the floor is 10.5px.
    fontSize: {
      wordmark: ['15px', { lineHeight: '18px', fontWeight: '600' }],
      'card-title': ['17px', { lineHeight: '23px', fontWeight: '500' }],
      title: ['15px', { lineHeight: '19px', fontWeight: '500' }],
      row: ['14.5px', { lineHeight: '19px', fontWeight: '500' }],
      body: ['13px', { lineHeight: '18px' }],
      meta: ['11.5px', { lineHeight: '16px' }],
      summary: ['11.5px', { lineHeight: '15px' }],
      micro: ['10.5px', { lineHeight: '14px', letterSpacing: '0.08em', fontWeight: '500' }],
    },
    // context/ui-context.md §5: 3px controls, 6px panels, pills only for dots.
    borderRadius: {
      control: '3px',
      panel: '6px',
      dot: '999px',
    },
    extend: {
      boxShadow: {
        // The only shadow in the UI: the ? popover and the overflow menu.
        popover: 'var(--shadow-popover)',
      },
      transitionDuration: {
        90: '90ms',
      },
      keyframes: {
        'popover-in': {
          from: { opacity: '0', transform: 'translateY(2px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        popover: 'popover-in 120ms ease-out',
      },
    },
  },
  plugins: [],
};
