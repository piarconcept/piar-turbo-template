import { expect, it } from 'vitest';
import { withLocale } from '../src/utils/with-locale';

it.each([
  ['/help', '/ca/help'],
  ['/ca/help', '/ca/help'],
  ['/ca', '/ca'],
  ['https://example.test', 'https://example.test'],
  ['#contact', '#contact'],
])('localizes %s exactly once', (href, expected) => {
  expect(withLocale(href, 'ca')).toBe(expected);
});
