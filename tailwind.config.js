export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { ink: '#0a0a14', panel: '#12121f', panel2: '#191930', line: '#262642', vio: '#8b5cf6', vio2: '#a78bfa', lime: '#b4f34d', amber2: '#fbbf24', coral: '#fb7185', sky2: '#38bdf8' },
    fontFamily: { display: ['"Space Grotesk"', 'system-ui', 'sans-serif'], sans: ['"DM Sans"', 'system-ui', 'sans-serif'] },
    boxShadow: { glow: '0 0 40px -8px rgba(139,92,246,.55)', lime: '0 0 30px -6px rgba(180,243,77,.5)' },
  } },
  plugins: [],
}
