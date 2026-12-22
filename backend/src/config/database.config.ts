import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Signer } from '@aws-sdk/rds-signer';

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

async function getIamAuthToken(
  configService: ConfigService,
): Promise<string | undefined> {
  const useIamAuth = configService.get<string>('DB_USE_IAM_AUTH') === 'true';
  if (!useIamAuth) {
    return configService.get<string>('DB_PASSWORD') ?? undefined;
  }

  const now = Date.now();
  if (cachedToken && now < tokenExpiry - 60000) {
    console.log('[DB Config] Using cached IAM auth token');
    return cachedToken ?? undefined;
  }

  const region = configService.get<string>('AWS_REGION') ?? 'us-east-1';
  const hostname = configService.get<string>('DB_HOST') ?? '';
  const port = parseInt(configService.get<string>('DB_PORT') ?? '5432', 10);
  const username = configService.get<string>('DB_USERNAME') ?? '';
  const accessKeyId = configService.get<string>('AWS_ACCESS_KEY_ID');
  const secretAccessKey = configService.get<string>('AWS_SECRET_ACCESS_KEY');
  const credentials =
    accessKeyId && secretAccessKey
      ? { accessKeyId, secretAccessKey }
      : undefined;

  if (!hostname || !username) {
    console.error(
      '[DB Config] DB_HOST or DB_USERNAME not configured for IAM auth',
    );
    return configService.get<string>('DB_PASSWORD') ?? undefined;
  }

  try {
    console.log('[DB Config] Generating IAM auth token...', {
      region,
      hostname,
      port,
      username,
    });
    const signer = new Signer({
      region,
      hostname,
      port,
      username,
      credentials,
    });
    const token = await signer.getAuthToken();
    console.log(
      '[DB Config] IAM auth token generated successfully, length:',
      token.length,
    );
    cachedToken = token;
    tokenExpiry = now + 840000; // 14 minutes (tokens valid for 15 min)
    return token;
  } catch (error) {
    console.error('[DB Config] Failed to generate IAM auth token:', error);
    return configService.get<string>('DB_PASSWORD') ?? undefined;
  }
}

export const getTypeOrmConfig = async (
  configService: ConfigService,
): Promise<TypeOrmModuleOptions> => {
  const databaseUrl = configService.get<string>('DATABASE_URL')?.trim();
  const baseConfig = {
    type: configService.get<any>('DB_TYPE', 'postgres'),
    ssl:
      configService.get<string>('DB_SSL') === 'false'
        ? false
        : {
            rejectUnauthorized: false,
          },
    extra: {
      max: parseInt(configService.get<string>('DB_POOL_MAX', '10'), 10),
      min: parseInt(configService.get<string>('DB_POOL_MIN', '0'), 10),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
    },
    retryAttempts: 10,
    retryDelay: 3000,
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../migrations/*{.ts,.js}'],
    migrationsTableName: 'typeorm_migrations',
    synchronize: false,
  };

  if (databaseUrl) {
    return {
      ...baseConfig,
      url: databaseUrl,
    } as TypeOrmModuleOptions;
  }

  return {
    ...baseConfig,
    host: configService.get<string>('DB_HOST', 'localhost'),
    port: parseInt(configService.get<string>('DB_PORT', '5432'), 10),
    username: configService.get<string>('DB_USERNAME'),
    password: () => getIamAuthToken(configService) as Promise<string>,
    database: configService.get<string>('DB_NAME'),
  } as TypeOrmModuleOptions;
};
