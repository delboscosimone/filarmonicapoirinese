import type { Config } from 'tailwindcss';

// Tutti i colori vengono dalle variabili del tema (lib/tema.ts → app/globals.css): niente esadecimali qui.
const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:      'rgb(var(--c-sfondo) / <alpha-value>)',
        surface: 'rgb(var(--c-superficie) / <alpha-value>)',
        border:  'rgb(var(--c-crema) / 0.14)', // filetto: calce al 14%, inchiostro al 14% dentro .manifesto
        red: {
          DEFAULT: 'rgb(var(--c-rosso) / <alpha-value>)',
          light:   'color-mix(in srgb, rgb(var(--c-rosso)) 80%, white)',
          dark:    'color-mix(in srgb, rgb(var(--c-rosso)) 80%, black)',
        },
        gold: {
          DEFAULT: 'rgb(var(--c-oro) / <alpha-value>)',
          light:   'color-mix(in srgb, rgb(var(--c-oro)) 80%, white)',
          dark:    'color-mix(in srgb, rgb(var(--c-oro)) 80%, black)',
        },
        cream: 'rgb(var(--c-crema) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        blue: {
          band:    'rgb(var(--c-blu) / <alpha-value>)',
          bandark: 'color-mix(in srgb, rgb(var(--c-blu)) 70%, black)',
        },
        whatsapp: 'rgb(var(--c-whatsapp) / <alpha-value>)',
      },
      borderRadius: { md: 'var(--raggio)' },
      fontFamily: {
        display: ['var(--f-titoli)'],
        body:    ['var(--f-testo)'],
        ui:      ['var(--f-testo)'],
      },
    },
  },
  plugins: [],
};

export default config;
