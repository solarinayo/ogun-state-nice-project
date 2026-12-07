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
        // Placeholder brand colours. The designer replaces these on Day 2.
        brand: {
          50: '#effaf3',
          100: '#d8f3e1',
          500: '#1f9d55',
          600: '#188046',
          700: '#146639',
          900: '#0d3d24',
        },
        accent: { 500: '#f59e0b', 600: '#d97706' },
      },
    },
  },
  plugins: [],
};
