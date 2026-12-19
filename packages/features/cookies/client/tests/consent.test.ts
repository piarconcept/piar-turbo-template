import { expect, it } from 'vitest';
import { parseConsent } from '../src/hooks/use-cookie-consent';

const stored = (analytics: unknown, marketing: unknown) =>
  JSON.stringify({
    status: 'accepted',
    updatedAt: '2026-01-03T00:00:00.000Z',
    preferences: { analytics, marketing },
  });

it('requires explicit boolean consent for each optional category', () => {
  expect(parseConsent(stored(false, false))?.status).toBe('rejected');
  expect(parseConsent(stored(true, false))?.status).toBe('custom');
  expect(parseConsent(stored(true, true))?.status).toBe('accepted');
  expect(parseConsent(stored('false', true))).toBeNull();
  expect(parseConsent('{')).toBeNull();
  expect(parseConsent(null)).toBeNull();
});
