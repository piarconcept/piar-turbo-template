import { defineConfig } from 'vitest/config';

// Turbo runs each workspace in its own directory. Browser suites override this locally.
export default defineConfig({ test: { environment: 'node' } });
