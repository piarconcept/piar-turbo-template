import { type ArgumentsHost, HttpException, Logger } from '@nestjs/common';
import { ApplicationError, ErrorCode } from '@piar/domain-models';
import { afterEach, expect, it, vi } from 'vitest';
import { GlobalExceptionFilter } from '../src';

afterEach(() => {
  vi.restoreAllMocks();
});
it.each([
  [null, 500],
  [undefined, 500],
  [{ code: '23505', message: 'private' }, 500],
  [new HttpException('private', 401), 401],
  [new HttpException('private', 999), 500],
  [new ApplicationError(ErrorCode.CONFLICT, 'private'), 409],
  [new ApplicationError('invalid' as ErrorCode, 'private'), 500],
] as const)('handles %o with a safe status', (error, status) => {
  const log = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
  const response = { status: vi.fn().mockReturnThis(), json: vi.fn() };
  const context = {
    getResponse: () => response,
    getRequest: () => ({ method: 'GET', url: '/private' }),
  };
  new GlobalExceptionFilter().catch(error, {
    switchToHttp: () => context,
  } as unknown as ArgumentsHost);
  expect(response.status).toHaveBeenCalledWith(status);
  expect(response.json).toHaveBeenCalledWith(
    expect.objectContaining({ statusCode: status, details: { eventId: expect.any(String) } }),
  );
  expect(JSON.stringify([log.mock.calls, response.json.mock.calls])).not.toContain('private');
});
