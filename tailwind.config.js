/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#e94560',
          50:  '#fff1f3',
          100: '#ffe4e8',
          500: '#e94560',
          600: '#d03050',
          700: '#b02040',
        },
        dark: {
          DEFAULT: '#1a1a2e',
          800:    '#16213e',
          900:    '#0f3460',
        },
        accent: '#f5a623',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
