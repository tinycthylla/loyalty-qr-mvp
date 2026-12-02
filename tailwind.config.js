/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        brand: ['"Montserrat"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          primary: 'var(--brand-primary)',
          secondary: 'var(--brand-secondary)',
          accent: 'var(--brand-accent)',
          canvas: 'var(--brand-canvas)',
          surface: 'var(--brand-surface)',
          border: 'var(--brand-border)',
          text: 'var(--brand-text)',
          muted: 'var(--brand-text-muted)',
        },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(22, 36, 27, 0.06)',
        phone: '0 24px 64px -16px rgba(10, 64, 33, 0.18), 0 8px 24px -8px rgba(22, 36, 27, 0.08)',
        floating: '0 12px 32px -4px rgba(10, 64, 33, 0.28)',
      },
    },
  },
  plugins: [],
};
