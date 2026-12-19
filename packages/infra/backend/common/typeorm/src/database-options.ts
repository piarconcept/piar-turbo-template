export function databaseOptions(url?: string) {
  if (!url || !URL.canParse(url) || !['postgres:', 'postgresql:'].includes(new URL(url).protocol)) {
    throw new Error('DATABASE_URL must be a PostgreSQL connection URL');
  }
  return {
    type: 'postgres' as const,
    url,
    installExtensions: false,
    synchronize: false,
    migrationsRun: false,
    dropSchema: false,
    logging: false,
  };
}
