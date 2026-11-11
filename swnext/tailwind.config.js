/** Tailwind is scoped to the study panels (.sw-study) and has no global reset, so the existing Logos-style CSS is untouched. */
const c = n => `rgb(var(--c-${n}) / <alpha-value>)`;
export default {
  content: ['./src/study/**/*.{ts,tsx}'],
  important: '.sw-study',
  corePlugins: { preflight: false },
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: { extend: {
    colors: { border: c('border'), input: c('border'), ring: c('primary'), background: c('bg'), foreground: c('fg'),
      primary: { DEFAULT: c('primary'), foreground: c('primary-fg') }, secondary: { DEFAULT: c('muted'), foreground: c('fg') },
      muted: { DEFAULT: c('muted'), foreground: c('muted-fg') }, accent: { DEFAULT: c('accent'), foreground: c('accent-fg') },
      card: { DEFAULT: c('bg'), foreground: c('fg') }, destructive: { DEFAULT: c('destructive'), foreground: c('primary-fg') } },
    borderRadius: { lg: '0.6rem', md: '0.45rem', sm: '0.3rem' },
  } },
};
