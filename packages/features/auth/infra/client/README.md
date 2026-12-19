# @piar/auth-infra-client

`HttpAuthRepository` adapts [Auth](../../configuration/README.md) to the backoffice BFF.
Use a separate instance per authenticated request when changing roles.

```typescript
import { HttpAuthRepository } from '@piar/auth-infra-client';

export async function makeAdmin(baseUrl: string, accessToken: string, userId: string) {
  const repository = new HttpAuthRepository(baseUrl, accessToken);
  return repository.updateUserRole({ userId, role: 'admin' });
}
```

The recovery method forwards the server acknowledgement. It cannot confirm delivery.
[Session handling and route contracts](../../../../../docs/features/auth-feature.md)
