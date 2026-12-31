/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        mmazone: {
          bg: '#041A1B',
          surface: '#082A26',
          elevated: '#0B322C',
          primary: '#53E09E',
          secondary: '#34D399',
          muted: '#A6C6BC',
          subtle: '#7FA39A',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Cairo"', 'system-ui', 'sans-serif'],
        arabic: ['"IBM Plex Sans Arabic"', '"Cairo"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        aurora: '0 0 60px -12px rgba(83, 224, 158, 0.35), 0 0 40px -16px rgba(83, 224, 158, 0.25)',
        glass: '0 20px 50px -20px rgba(2, 18, 16, 0.75)',
        glow: '0 0 24px rgba(83, 224, 158, 0.28)',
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
