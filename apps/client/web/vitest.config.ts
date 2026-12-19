import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: { server: { deps: { inline: ['next-intl'] } }, include: ['tests/**/*.test.{ts,tsx}'] },
});
