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
          primary: '#6366F1',
          'primary-light': '#818CF8',
          'primary-dark': '#4F46E5',
          verified: '#00D084',
          alert: '#EF4444',
          gold: '#F59E0B'
        },
        surface: {
          'dark-base': '#0E0F19',
          'dark-card': '#161724',
          'dark-card-hover': '#1F2033',
          'light-base': '#F8F9FE',
          'light-card': '#FFFFFF',
          'light-card-hover': '#F1F3F9'
        }
      },
      fontFamily: {
        headline: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'neon-purple': '0 0 20px -3px rgba(99, 102, 241, 0.45)',
        'neon-green': '0 0 20px -3px rgba(0, 208, 132, 0.45)',
        'neon-gold': '0 0 20px -3px rgba(245, 158, 11, 0.45)'
      }
    },
  },
  plugins: [],
}
