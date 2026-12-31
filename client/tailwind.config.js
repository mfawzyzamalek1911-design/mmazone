/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        mmazone: {
          bg: '#050A16',
          surface: '#0B1630',
          elevated: '#11213F',
          primary: '#2F6BFF',
          secondary: '#5B8CFF',
          muted: '#A7B4D1',
          subtle: '#7C8CB0',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Cairo"', 'system-ui', 'sans-serif'],
        arabic: ['"IBM Plex Sans Arabic"', '"Cairo"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        aurora: '0 0 60px -12px rgba(47, 107, 255, 0.35), 0 0 40px -16px rgba(47, 107, 255, 0.25)',
        glass: '0 20px 50px -20px rgba(3, 8, 20, 0.75)',
        glow: '0 0 24px rgba(47, 107, 255, 0.28)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      animation: {
        'aurora-drift': 'auroraDrift 18s ease-in-out infinite alternate',
        'aurora-drift-slow': 'auroraDriftSlow 24s ease-in-out infinite alternate',
      },
      keyframes: {
        auroraDrift: {
          '0%': { transform: 'translate3d(0%, 0%, 0) scale(1)' },
          '100%': { transform: 'translate3d(6%, -5%, 0) scale(1.12)' },
        },
        auroraDriftSlow: {
          '0%': { transform: 'translate3d(0%, 0%, 0) scale(1.05)' },
          '100%': { transform: 'translate3d(-7%, 4%, 0) scale(0.95)' },
        },
      },
    },
  },
  plugins: [],
};
