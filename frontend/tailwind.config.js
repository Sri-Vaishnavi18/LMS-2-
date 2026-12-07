/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#2563EB',
          'primary-light': '#3B82F6',
          'primary-dark': '#1D4ED8',
          verified: '#10B981',
          alert: '#EF4444',
          gold: '#D97706'
        },
        surface: {
          'dark-base': '#0B0D11',
          'dark-card': '#13161D',
          'dark-card-hover': '#1B1F29',
          'light-base': '#F5F6F8',
          'light-card': '#FFFFFF',
          'light-card-hover': '#EEF0F4'
        }
      },
      fontFamily: {
        headline: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'neon-purple': '0 1px 2px 0 rgba(0, 0, 0, 0.08)',
        'neon-green': '0 1px 2px 0 rgba(0, 0, 0, 0.08)',
        'neon-gold': '0 1px 2px 0 rgba(0, 0, 0, 0.08)'
      }
    },
  },
  plugins: [],
}
