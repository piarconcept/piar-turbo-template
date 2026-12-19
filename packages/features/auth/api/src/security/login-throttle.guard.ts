import { createHash } from 'node:crypto';
import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import {
  InjectThrottlerStorage,
  minutes,
  ThrottlerException,
  type ThrottlerStorage,
} from '@nestjs/throttler';

const windows = [
  { name: 'login-short', ttl: minutes(1), limit: 5 },
  { name: 'login-long', ttl: minutes(15), limit: 20 },
];

@Injectable()
export class LoginThrottleGuard implements CanActivate {
  constructor(@InjectThrottlerStorage() private readonly storage: ThrottlerStorage) {}

  async canActivate(context: ExecutionContext) {
    // The global BFF guard also applies its independent source-IP quotas to this handler.
    const { body } = context.switchToHttp().getRequest<{ body?: { email?: unknown } }>();
    if (typeof body?.email !== 'string' || body.email.length > 254) return true;
    const identity = createHash('sha256').update(body.email.trim().toLowerCase()).digest('hex');
    for (const { name, ttl, limit } of windows) {
      const result = await this.storage.increment(`${name}:${identity}`, ttl, limit, ttl, name);
      if (result.isBlocked) throw new ThrottlerException();
    }
    return true;
  }
}
