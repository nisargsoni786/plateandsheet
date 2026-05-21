/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: { DEFAULT: '#1a1d23', 1: '#1e222a', 2: '#252930', 3: '#2e3340' },
        border: { DEFAULT: '#353b47' },
        accent: { DEFAULT: '#3b82f6', hover: '#2563eb' },
        text: { primary: '#e2e8f0', secondary: '#94a3b8', muted: '#64748b' },
      },
    },
  },
  plugins: [],
}
