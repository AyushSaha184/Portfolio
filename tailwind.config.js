/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Figtree', 'system-ui', '-apple-system', 'sans-serif'],
        script: ['momoSignature', 'Caveat', 'cursive'],
      },
      colors: {
        accent: {
          DEFAULT: '#0099ff',
          deep: '#0077d4',
          bright: '#4cb8ff',
          pale: '#d8efff',
        },
        ink: '#0e1116',
        canvas: '#f1f5f9',
        'canvas-subtle': '#e8eef5',
        'canvas-sunken': '#dee6ef',
        obsidian: '#0d141b',
      },
    },
  },
  plugins: [],
};
