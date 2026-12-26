/**
 * Colours are roles, not hues: each one points at a variable from src/index.css that has a
 * dark and a light value. `text-text-dark`, for example, is the main text colour in both themes.
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--primary)',
          dark: 'var(--primary-dark)',
          light: 'var(--primary-light)',
        },
        neon: 'var(--neon)',
        accent: 'var(--accent)',
        link: 'var(--link)',
        // Dark enough for white text to meet WCAG AA contrast.
        badge: {
          blue: '#2471a3',
          orange: '#b35c0e',
          coral: '#c0392b',
          teal: '#117864',
          purple: '#7c3aed',
          green: '#1e8449',
        },
        surface: {
          page: 'var(--surface-page)',
          card: 'var(--surface-card)',
          raised: 'var(--surface-raised)',
          input: 'var(--surface-input)',
        },
        border: {
          DEFAULT: 'var(--border)',
          strong: 'var(--border-strong)',
        },
        text: {
          dark: 'var(--text)',
          muted: 'var(--text-muted)',
          light: 'var(--text-placeholder)',
        },
        success: { DEFAULT: 'var(--success)', light: 'var(--success-light)' },
        warning: { DEFAULT: 'var(--warning)', light: 'var(--warning-light)' },
        danger: { DEFAULT: 'var(--danger)', dark: 'var(--danger-dark)', light: 'var(--danger-light)' },
        info: { DEFAULT: 'var(--info)', light: 'var(--info-light)' },
        chart: {
          1: 'var(--chart-1)',
          2: 'var(--chart-2)',
          3: 'var(--chart-3)',
        },
      },
      // Fills that carry white text are too dark to be text or thin lines on a dark card.
      textColor: {
        primary: 'var(--link)',
        danger: 'var(--danger-text)',
      },
      borderColor: {
        primary: 'var(--neon)',
        danger: 'var(--danger-text)',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
