/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: { DEFAULT: '#030712', surface: '#0F172A', elevated: '#1E293B', card: '#334155' },
        brand: { DEFAULT: '#10B981', dark: '#059669', light: '#34D399' },
        positive: '#10B981',
        negative: '#EF4444',
        accent: '#F59E0B',
        text: { primary: '#F1F5F9', secondary: '#94A3B8', muted: '#475569' },
        border: { DEFAULT: '#334155', light: '#475569' },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
