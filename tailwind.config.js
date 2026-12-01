/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'surface-main': 'var(--bg-main)',
        'surface-card': 'var(--surface-card)',
        'surface-chip': 'var(--surface-chip)',
        'surface-search': 'var(--surface-search)',
        'brand-terracotta': '#C75A32',
        'brand-orange': '#F3A65A',
        'brand-highlight': 'var(--accent-highlight)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-tertiary': 'var(--text-tertiary)',
        'border-subtle': 'var(--border-subtle)',
        card: {
          yellow: 'var(--card-yellow)',
          plum: 'var(--card-plum)',
          navy: 'var(--card-navy)',
          rust: 'var(--card-rust)',
          grey: 'var(--card-grey)',
          white: 'var(--card-white)',
          slate: 'var(--card-slate)',
          taupe: 'var(--card-taupe)',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        display: ['Nunito', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        '2.5xl': '20px',
        '3xl': '24px',
        '4xl': '28px',
        '5xl': '32px',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top, 0px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
        'safe-left': 'env(safe-area-inset-left, 0px)',
        'safe-right': 'env(safe-area-inset-right, 0px)',
      },
      boxShadow: {
        'card-soft': '0 4px 20px -2px rgba(0, 0, 0, 0.04)',
        'card-hover': '0 12px 32px -4px rgba(0, 0, 0, 0.08)',
        'floating-nav': '0 -4px 24px 0 rgba(0, 0, 0, 0.04), 0 12px 32px 0 rgba(0, 0, 0, 0.08)',
      },
    },
  },
  plugins: [],
}
