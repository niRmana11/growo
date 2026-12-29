/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Official GrowO brand kit palette (sampled from approved vector artwork)
        brand: {
          lime: '#98CE3F',
          green: '#34AE52',
          forest: '#10783A',
          ink: '#02101D',
          gray: '#707782',
          paper: '#FAFAFA',
        },
        // Layered dark surfaces derived from GrowO Ink (#02101D)
        ink: {
          950: '#02101D', // Canvas background
          900: '#091928', // Cards, navbar, panels
          800: '#0F2438', // Elevated inputs, secondary surfaces
          700: '#1A3248', // 1px crisp borders & dividers
          600: '#26435E', // Active/hover borders
        },
        growo: {
          50: '#F4FBF1',
          100: '#E5F6DF',
          200: '#CBECC1',
          300: '#AAD23C',
          400: '#98CE3F',
          500: '#34AE52',
          600: '#249A58',
          700: '#1C9757',
          800: '#10783A',
          900: '#0B5A2B',
          950: '#02101D',
        },
        // Semantic aliases matching the brand kit
        primary: '#34AE52',
        success: '#34AE52',
        darkGreen: '#10783A',
        darkNav: '#02101D',
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem',
        '2xl': '2.5rem',
        '3xl': '3rem',
      },
    },
  },
  plugins: [],
};
