import { expect, it, vi, afterEach } from 'vitest';
import { ApplicationError, ErrorCode } from '@piar/domain-models';
import { wrapServerAction } from '../src/server';
import { deserializeJsonError } from '../src/shared';

afterEach(() => {
  vi.restoreAllMocks();
});
it.each([
  new Error('private'),
  new ApplicationError(
    ErrorCode.CONFLICT,
    'private',
    { email: 'private' },
    'account_version_conflict',
  ),
])('removes private arguments, messages and details', async (error) => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => {});
  const result = await wrapServerAction(async (value: string) => {
    throw value ? error : null;
  })('private');
  expect(result).toMatchObject({
    success: false,
    error: {
      code:
        error instanceof ApplicationError ? ErrorCode.CONFLICT : ErrorCode.INTERNAL_SERVER_ERROR,
    },
  });
  if (!result.success) expect(log.mock.calls[0][1].eventId).toBe(result.error.eventId);
  expect(JSON.stringify([result, log.mock.calls])).not.toContain('private');
});
it('validates the wire shape before reconstructing a business error', () => {
  const json = {
    code: 'NOT_FOUND',
    message: 'Not found',
    timestamp: new Date().toISOString(),
    statusCode: 404,
    i18nKey: 'missing',
  };
  expect(deserializeJsonError(json)).toMatchObject({
    code: ErrorCode.NOT_FOUND,
    reason: 'missing',
  });
  expect(deserializeJsonError({ ...json, code: 'INVALID' })).not.toBeInstanceOf(ApplicationError);
});
