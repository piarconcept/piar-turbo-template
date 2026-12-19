import { resolveAllowedOrigins } from './allowed-origins';

export function loadBffConfiguration(
  app: 'web' | 'backoffice',
  env: NodeJS.ProcessEnv = process.env,
) {
  const environment = env.NODE_ENV ?? 'development';
  if (!['development', 'test', 'production', 'prod'].includes(environment))
    throw new Error('Invalid NODE_ENV');
  const production =
    ['prod', 'production'].includes(environment) ||
    ['prod', 'production'].includes(env.APP_ENV ?? '');
  const rawPort = env.PORT ?? (app === 'web' ? '5010' : '5050');
  if (!/^\d{1,5}$/.test(rawPort) || Number(rawPort) < 1 || Number(rawPort) > 65535)
    throw new Error('Invalid PORT');

  const origins =
    app === 'web'
      ? resolveAllowedOrigins(env.WEB_CLIENT_URL, ['http://localhost:3000'], production)
      : resolveAllowedOrigins(
          env.BACKOFFICE_CLIENT_URL,
          ['http://localhost:3000', 'http://localhost:3001'],
          production,
        );
  return {
    app: { port: Number(rawPort), origins, swagger: !production && environment === 'development' },
  };
}
