import { randomUUID } from 'node:crypto';
import {
  type ExceptionFilter,
  Catch,
  type ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { ApplicationError } from '@piar/domain-models';
import { serializeApplicationError, serializeHttpError } from '@piar/http-errors';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const eventId = randomUUID();
    const body =
      exception instanceof ApplicationError
        ? serializeApplicationError(exception, eventId)
        : serializeHttpError(
            exception instanceof HttpException ? exception.getStatus() : 500,
            eventId,
          );

    this.logger.error({
      eventId,
      method: request.method,
      route: request.route?.path ?? 'unmatched',
      code: body.code,
      statusCode: body.statusCode,
    });
    response.status(body.statusCode).json(body);
  }
}
