/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'quiz-dark': '#0a0a0f',
        'quiz-purple': {
          400: '#a855f7',
          500: '#8b5cf6',
          600: '#7c3aed'
        },
        'quiz-pink': '#ec4899',
        'quiz-cyan': '#06b6d4'
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif']
      }
    }
  },
  safelist: [
    'bg-purple-500',
    'bg-pink-500',
    'bg-cyan-500',
    'bg-orange-500',
    'hover:bg-purple-600',
    'hover:bg-pink-600',
    'hover:bg-cyan-600',
    'hover:bg-orange-600'
  ],
  plugins: []
};
