import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}', './lib/**/*.{js,ts,jsx,tsx}'],
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        bg: '#FAFAF8',
        surface: '#FFFFFF',
        dark: '#1A1A18',
        ink: '#2C2C2A',
        muted: '#7A7A72',
        accent: { DEFAULT: '#C4773B', hover: '#A8622E', soft: '#FBF4ED', light: '#E2A574' },
        line: '#E8E4DC',
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 10px rgba(26,26,24,.05)',
        float: '0 10px 30px rgba(26,26,24,.14)',
      },
      keyframes: {
        rise: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
        sheet: { from: { transform: 'translateY(100%)' }, to: { transform: 'none' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        dot: { '0%,60%,100%': { opacity: '.25', transform: 'translateY(0)' }, '30%': { opacity: '1', transform: 'translateY(-3px)' } },
      },
      animation: {
        rise: 'rise .45s ease-out both',
        sheet: 'sheet .32s cubic-bezier(.2,.8,.2,1) both',
        fade: 'fade .25s ease-out both',
        dot: 'dot 1s infinite ease-in-out',
      },
    },
  },
  plugins: [],
};
export default config;
