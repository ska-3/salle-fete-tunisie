/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef7ee',
          100: '#fdecd4',
          200: '#fad6a8',
          300: '#f7b871',
          400: '#f49138',
          500: '#f17315',
          600: '#e2570b',
          700: '#bb400b',
          800: '#953310',
          900: '#792c10',
        }
      },
      fontFamily: {
        'display': ['Playfair Display', 'serif'],
        'body': ['Inter', 'sans-serif']
      }
    },
  },
  plugins: [],
}
