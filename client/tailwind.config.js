/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6b00b3',
          dark: '#4a007d',
          light: '#f3e6ff',
        },
        // Dark enough for white text to meet WCAG AA contrast.
        badge: {
          blue: '#2471a3',
          orange: '#b35c0e',
          coral: '#c0392b',
          teal: '#117864',
          purple: '#8e44ad',
          green: '#1e8449',
        },
        surface: {
          page: '#f0f4f8',
          card: '#ffffff',
        },
        border: {
          DEFAULT: '#e5e7eb',
          strong: '#c3c8d1',
        },
        text: {
          dark: '#1a1a2e',
          muted: '#5a6272',
          light: '#6f7787',
        },
        success: { DEFAULT: '#166534', light: '#dcfce7' },
        warning: { DEFAULT: '#854d0e', light: '#fef9c3' },
        danger: { DEFAULT: '#b91c1c', dark: '#991b1b', light: '#fee2e2' },
        info: { DEFAULT: '#1e40af', light: '#dbeafe' },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
