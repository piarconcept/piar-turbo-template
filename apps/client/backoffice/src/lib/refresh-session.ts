import type { JWT } from 'next-auth/jwt';
import type { HttpAuthRepository } from '@piar/auth-infra-client';

export async function refreshSession(token: JWT, auth: Pick<HttpAuthRepository, 'refresh'>) {
  if (
    !token.refreshToken ||
    (token.refreshExpiresAt !== undefined && Date.now() >= token.refreshExpiresAt)
  )
    return null;
  try {
    const session = await auth.refresh({ refreshToken: token.refreshToken });
    const expiresAt = Date.parse(session.expiresAt);
    if (session.account.id !== token.id || !session.token || !(expiresAt > Date.now())) return null;
    return {
      ...token,
      email: session.account.email ?? '',
      name: session.account.email ?? '',
      role: session.account.role ?? 'user',
      accessToken: session.token,
      expiresAt,
      refreshToken: session.refreshToken ?? token.refreshToken,
      refreshExpiresAt: session.refreshExpiresAt
        ? Date.parse(session.refreshExpiresAt)
        : token.refreshExpiresAt,
    };
  } catch {
    return null;
  }
}
