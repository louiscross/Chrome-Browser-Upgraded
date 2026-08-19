/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,html}",
    "./*.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        chrome: {
          bgPrimary: 'var(--bg-primary)',
          bgSecondary: 'var(--bg-secondary)',
          bgCard: 'var(--bg-card)',
          bgHover: 'var(--bg-hover)',
          textPrimary: 'var(--text-primary)',
          textMuted: 'var(--text-muted)',
          textDim: 'var(--text-dim)',
          border: 'var(--border-color)',
          borderSubtle: 'var(--border-subtle)',
          accent: 'var(--accent-color)',
          accentBg: 'var(--accent-bg)',
          accentHover: 'var(--accent-hover)',
          chipBg: 'var(--chip-active-bg)',
          chipText: 'var(--chip-active-text)',
        },
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#36abf7',
          500: '#0c8fe9',
          600: '#0170c7',
          700: '#025aa1',
          800: '#064b85',
          900: '#0b3f6f',
        },
        surface: {
          light: '#ffffff',
          dark: '#202124',
          oled: '#000000',
          elevated: '#292a2d',
          border: '#3c4043',
        }
      },
      fontFamily: {
        sans: ['"Google Sans"', '"Google Sans Text"', 'Roboto', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      boxShadow: {
        'glow': '0 0 20px -5px rgba(26, 115, 232, 0.4)',
        'chrome': '0 1px 3px 0 rgba(0, 0, 0, 0.12), 0 1px 2px 0 rgba(0, 0, 0, 0.08)',
        'chrome-elevation': '0 4px 12px 0 rgba(0, 0, 0, 0.15)',
        'modal': '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
      }
    },
  },
  plugins: [],
}
