import { builtinEnvironments } from 'vitest/runtime';

// Vitest's jsdom environment replaces AbortSignal but keeps Node's Request.
// Node 24 rejects that mixed pair, so preserve native cancellation constructors.
export default {
  name: 'jsdom-node-fetch',
  viteEnvironment: 'client',
  async setup(global, options) {
    const { AbortController, AbortSignal } = global;
    const environment = await builtinEnvironments.jsdom.setup(global, options);
    global.AbortController = AbortController;
    global.AbortSignal = AbortSignal;
    return environment;
  },
};
