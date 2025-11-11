/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#151515',
        mist: '#f5f5f5',
        accent: {
          DEFAULT: '#ff5c7c',
          50: '#fff0f3',
          100: '#ffd9e1',
          200: '#ffb0c4',
          300: '#ff86a6',
          400: '#ff5c88',
          500: '#ff3b73',
          600: '#e01d5d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'ui-sans-serif', 'sans-serif'],
        handwriting: ['Caveat', 'Inter', 'system-ui', 'sans-serif'],
        typewriter: ['"Special Elite"', 'ui-serif', 'serif'],
      },
      boxShadow: {
        card: '0 25px 50px rgba(15, 23, 42, 0.10)',
      },
    },
  },
  plugins: [],
}
