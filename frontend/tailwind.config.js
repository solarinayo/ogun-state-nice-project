/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))' },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        brand: {
          50: '#edfdf0',
          100: '#d4f8da',
          200: '#a8efb4',
          500: '#0AA516',
          600: '#0AA516',
          700: '#15492D',
          800: '#103d25',
          900: '#0b2e1c',
        },
        ogun: {
          green: '#0AA516',
          forest: '#15492D',
          warm: '#F8BB86',
        },
      },
    },
  },
  plugins: [],
};