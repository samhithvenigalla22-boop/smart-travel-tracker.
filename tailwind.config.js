/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], display: ['"Space Grotesk"', 'sans-serif'] },
      colors: {
        brand: { 400:'#599cff', 500:'#3279ff', 600:'#1f5cf5', 700:'#1846dc' }
      },
      animation: { float: 'float 6s ease-in-out infinite' },
      keyframes: { float: { '0%,100%':{transform:'translateY(0)'}, '50%':{transform:'translateY(-20px)'} } }
    }
  },
  plugins: []
};