# @piar/infra-backend-common-error

Register `{ provide: APP_FILTER, useClass: GlobalExceptionFilter }` once in each BFF.
Only instances of the shared application error or Nest HTTP exception receive special handling.
The [HTTP serializer](../../../common/http-errors/src/index.ts) maps known codes to public messages
and a correlation ID. Server actions use the same mapping. Keep request values, raw database
errors and exception stacks out of both responses and logs.
