import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#060508',        // พื้นหลังหลัก (ดำ)
        panel: '#15131b',      // พื้นผิวการ์ด (เทาเข้ม)
        raised: '#1f1c28',
        edge: '#2e2a3b',
        arcane: { DEFAULT: '#7c4fd8', soft: '#a98cf0', deep: '#3a2270' },
        gold: { DEFAULT: '#d9a845', soft: '#f0cf85', deep: '#7a5a1c' },
        azure: { DEFAULT: '#5b8def', soft: '#9bbcff' },
        bone: '#e9e4f2',
        mute: '#9d97ad',
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        rune: '0 0 0 1px rgba(217,168,69,.35), 0 0 24px rgba(124,79,216,.25)',
      },
    },
  },
  plugins: [],
};
export default config;
