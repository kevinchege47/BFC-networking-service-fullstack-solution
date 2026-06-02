/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'xs': ['0.8rem', { lineHeight: '1.2rem' }],
        'sm': ['0.9rem', { lineHeight: '1.35rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.875rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      },
      colors: {
        brand: {
          50:  '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        surface: '#f8fafc',
        card:    '#ffffff',
        border:  '#e2e8f0',
        'border-strong': '#cbd5e1',
        status: {
          online:          '#16a34a',
          'online-light':  '#dcfce7',
          'online-ring':   '#86efac',
          offline:         '#dc2626',
          'offline-light': '#fee2e2',
          'offline-ring':  '#fca5a5',
          degraded:        '#d97706',
          'degraded-light':'#fef3c7',
          'degraded-ring': '#fcd34d',
          stale:           '#6b7280',
          'stale-light':   '#f3f4f6',
          'stale-ring':    '#d1d5db',
        },
        ink: {
          900: '#0f172a',
          700: '#334155',
          500: '#64748b',
          300: '#94a3b8',
          100: '#e2e8f0',
        },
      },
      boxShadow: {
        card:  '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.04)',
        'card-hover': '0 4px 12px 0 rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        modal: '0 20px 60px -10px rgb(0 0 0 / 0.2)',
      },
      animation: {
        'fade-in':  'fade-in 0.18s ease-out',
        'slide-up': 'slide-up 0.22s ease-out',
        'dot-pulse':'dot-pulse 2s ease-in-out infinite',
      },
      keyframes: {
        'fade-in':  { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'dot-pulse':{ '0%,100%': { opacity: '1' }, '50%': { opacity: '0.35' } },
      },
    },
  },
  plugins: [],
}
