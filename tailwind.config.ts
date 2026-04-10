import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'bg-base':    'var(--bg-base)',
        'bg-surface': 'var(--bg-surface)',
        'bg-glass':   'var(--bg-glass)',
        'accent-1':   'var(--accent-1)',
        'accent-2':   'var(--accent-2)',
        'accent-3':   'var(--accent-3)',
        'text-primary': 'var(--text-primary)',
        'text-muted':   'var(--text-muted)',
      },
      fontFamily: {
        display: ['Syne', 'system-ui', 'sans-serif'],
        body:    ['DM Sans', 'system-ui', 'sans-serif'],
        mono:    ['Space Mono', 'monospace'],
      },
      borderRadius: {
        card:  '16px',
        input: '12px',
        pill:  '100px',
      },
      backdropBlur: {
        glass: '16px',
      },
    },
  },
  plugins: [],
}

export default config
