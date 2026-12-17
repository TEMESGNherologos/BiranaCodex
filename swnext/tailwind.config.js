/** Tailwind is scoped to the study panels (.sw-study) and has no global reset, so the existing Logos-style CSS is untouched. */
const c = n => `rgb(var(--c-${n}) / <alpha-value>)`;
export default {
  content: ['./src/study/**/*.{ts,tsx}', './src/scriptorium/**/*.{ts,tsx}'],
  important: '.sw-study',
  corePlugins: { preflight: false },
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: { extend: {
    fontFamily: { display: ['Georgia', 'Times New Roman', 'serif'] },
    borderRadius: { lg: '0.6rem', md: '0.45rem', sm: '0.3rem', card: '1rem' },
    colors: { border: c('border'), input: c('border'), ring: c('primary'), background: c('bg'), foreground: c('fg'),
      primary: { DEFAULT: c('primary'), foreground: c('primary-fg') }, secondary: { DEFAULT: c('muted'), foreground: c('fg') },
      muted: { DEFAULT: c('muted'), foreground: c('muted-fg') }, accent: { DEFAULT: c('accent'), foreground: c('accent-fg') },
      card: { DEFAULT: c('bg'), foreground: c('fg') }, destructive: { DEFAULT: c('destructive'), foreground: c('primary-fg') },
      parchment: '#f3efe6', paper: '#faf7f1', ink: '#1e1a16', line: '#e3d9c8',
      oxblood: { DEFAULT: '#7a2e2a', soft: '#f6e7e2' }, brass: { DEFAULT: '#9a7340', soft: '#f6efe2' }, olive: { DEFAULT: '#3e5344', soft: '#e6efe8' } },
  } },
};