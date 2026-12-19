import { expect, it } from 'vitest';
import { loadBffConfiguration } from '../src/origin/bff-config';

it('uses one source for CORS, Swagger and listening ports', () => {
  expect(loadBffConfiguration('web', {}).app.port).toBe(5010);
  expect(loadBffConfiguration('backoffice', {}).app.port).toBe(5050);
  for (const NODE_ENV of ['production', 'prod']) {
    expect(
      loadBffConfiguration('web', { NODE_ENV, PORT: '443', WEB_CLIENT_URL: 'https://example.test' })
        .app,
    ).toEqual({ port: 443, origins: ['https://example.test'], swagger: false });
    for (const WEB_CLIENT_URL of [
      undefined,
      'http://[::1]:3000',
      'http://127.1.1.1',
      'http://localhost.',
    ]) {
      expect(() => loadBffConfiguration('web', { NODE_ENV, WEB_CLIENT_URL })).toThrow();
    }
  }
});
it.each([
  { PORT: '3000abc' },
  { PORT: '0' },
  { PORT: '65536' },
  { NODE_ENV: 'prd' },
  { APP_ENV: 'production' },
])('fails closed for %o', (env) => {
  expect(() => loadBffConfiguration('web', env)).toThrow();
});
