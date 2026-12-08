export type DatabaseDriver = 'sqlite' | 'postgres';

export interface DatabaseDriverStatus {
  driver: DatabaseDriver;
  configured: boolean;
  reason?: string;
}

export function getDatabaseDriverStatus(
  env: Record<string, string | undefined> = process.env
): DatabaseDriverStatus {
  const driver = (env.DB_DRIVER?.trim().toLowerCase() === 'postgres'
    ? 'postgres'
    : 'sqlite') as DatabaseDriver;

  if (driver === 'postgres') {
    const url = env.DATABASE_URL?.trim();
    if (!url || !/^postgres(ql)?:\/\//i.test(url)) {
      return {
        driver: 'postgres',
        configured: false,
        reason: 'DB_DRIVER=postgres requires a valid postgres:// or postgresql:// DATABASE_URL.',
      };
    }
    return { driver: 'postgres', configured: true };
  }

  return { driver: 'sqlite', configured: true };
}
