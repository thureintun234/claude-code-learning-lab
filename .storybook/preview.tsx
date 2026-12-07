import { definePreview } from '@storybook/nextjs-vite';
import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { fontClassNames } from '../styles/fonts';
// The same two files the app loads in app/layout.tsx, so stories render exactly like the app.
import '../styles/tokens.css';
import '../app/globals.css';

// next/font injects --font-sans / --font-mono through class names that the app puts on <html>.
document.documentElement.classList.add(...fontClassNames.split(' '));

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  parameters: {
    layout: 'padded',
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    // Canvas backgrounds follow the design tokens.
    backgrounds: {
      options: {
        page: { name: 'bg', value: 'var(--bg)' },
        surface: { name: 'surface', value: 'var(--surface)' },
        card: { name: 'card', value: 'var(--card)' },
      },
    },
    a11y: { test: 'error' },
  },
  initialGlobals: { backgrounds: { value: 'page' } },
});
