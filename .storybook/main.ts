import { defineMain } from '@storybook/nextjs-vite/node';

export default defineMain({
  stories: [
    // Foundations docs: colours, typography, spacing, motion, contributing.
    '../stories/**/*.mdx',
    // Stories live next to the component they document.
    '../components/**/*.stories.@(ts|tsx)',
  ],
  addons: [
    '@storybook/addon-vitest',
    '@storybook/addon-a11y',
    '@storybook/addon-docs',
  ],
  framework: '@storybook/nextjs-vite',
});
