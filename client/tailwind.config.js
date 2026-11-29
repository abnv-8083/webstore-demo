/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: 'rgb(var(--color-ivory) / <alpha-value>)',
        linen: 'rgb(var(--color-linen) / <alpha-value>)',
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        charcoal: 'rgb(var(--color-charcoal) / <alpha-value>)',
        muted: 'rgb(var(--color-muted) / <alpha-value>)',
        olive: 'rgb(var(--color-olive) / <alpha-value>)',
        terracotta: 'rgb(var(--color-terracotta) / <alpha-value>)',
        hairline: 'rgb(var(--color-hairline) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"BBH Bogle"', '"DM Sans"', 'sans-serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.18em',
        widest2: '0.26em',
      },
    },
  },
  plugins: [],
};
