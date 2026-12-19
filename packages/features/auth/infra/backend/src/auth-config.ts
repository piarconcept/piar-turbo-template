export interface AuthConfig {
  accessSeconds: number;
  refreshSeconds: number;
  localBootstrap: boolean;
}

const secondsByUnit = { s: 1, m: 60, h: 3600, d: 86400 };

function durationSeconds(name: string, value: string): number {
  const match = /^(\d+)([smhd])$/.exec(value.trim().toLowerCase());
  if (match) {
    const seconds = Number(match[1]) * secondsByUnit[match[2] as keyof typeof secondsByUnit];
    if (Number.isSafeInteger(seconds) && seconds > 0 && seconds <= 2_147_483_647) return seconds;
  }
  throw new Error(`${name} must be a positive duration such as 15m, 1h or 30d.`);
}

export function resolveAuthConfig(env: NodeJS.ProcessEnv): AuthConfig {
  return {
    accessSeconds: durationSeconds('JWT_EXPIRES_IN', env.JWT_EXPIRES_IN ?? '1h'),
    refreshSeconds: durationSeconds('JWT_REFRESH_EXPIRES_IN', env.JWT_REFRESH_EXPIRES_IN ?? '30d'),
    localBootstrap:
      env.APP_ENV === 'local' &&
      (!env.NODE_ENV || env.NODE_ENV === 'development' || env.NODE_ENV === 'test'),
  };
}
