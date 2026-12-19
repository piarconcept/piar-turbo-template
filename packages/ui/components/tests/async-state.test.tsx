import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { AsyncState } from '../src/molecules/AsyncState';

it('distinguishes a retryable failure from a successful empty result', () => {
  const failure = renderToStaticMarkup(
    <AsyncState title="Failed" variant="error" actionLabel="Retry" onAction={() => {}} />,
  );
  const empty = renderToStaticMarkup(
    <AsyncState title="No results" variant="empty" actionLabel="Retry" />,
  );
  expect(failure).toContain('role="alert"');
  expect(failure).toContain('Retry');
  expect(empty).toContain('role="status"');
  expect(empty).not.toContain('Retry');
});
