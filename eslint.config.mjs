import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: import.meta.dirname });

const config = [
  { ignores: [".next/**", "node_modules/**", "storybook-static/**", "next-env.d.ts", "mcp/**", "plugins/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    // A story's `render` function is a component in practice, so hooks in it are fine.
    files: ["**/*.stories.tsx"],
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
];

export default config;
