/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Refined terminal palette: near-black, one cool accent, one warm prompt colour.
        bg: "#0B0B0D",
        surface: "#141417",
        raised: "#1B1B1F",
        text: "#E8E8EC",
        muted: "#8E8E98",
        faint: "#5A5A63",
        border: "#26262B",
        primary: "#5EEAD4",
        secondary: "#F5B971",
        accent: "#A78BFA",
      },
      fontFamily: {
        sans: ['"Inter"', '"PingFang SC"', '"Hiragino Sans GB"', '"Noto Sans SC"', '"Microsoft YaHei"', 'sans-serif'],
        serif: ['"Lora"', '"Songti SC"', '"Noto Serif SC"', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"PingFang SC"', '"Noto Sans SC"', 'monospace'],
      },
      keyframes: { blink: { '0%,49%': { opacity: '1' }, '50%,100%': { opacity: '0' } } },
      animation: { blink: 'blink 1.1s step-end infinite' },
    },
  },
  plugins: [],
}
