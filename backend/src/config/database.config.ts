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
    const signer = new Signer({ region, hostname, port, username });
    const token = await signer.getAuthToken();
    console.log(
      '[DB Config] IAM auth token generated successfully, length:',
      token.length,
    );
    cachedToken = token;
    tokenExpiry = now + 900000;
    return token;
  } catch (error) {
    console.error('[DB Config] Failed to generate IAM auth token:', error);
    return configService.get<string>('DB_PASSWORD') ?? undefined;
  }
}

export const getTypeOrmConfig = async (
  configService: ConfigService,
): Promise<TypeOrmModuleOptions> => {
  const password = await getIamAuthToken(configService);
  console.log(
    '[DB Config] Final password type:',
    typeof password,
    'length:',
    password?.length,
  );

  return {
    type: configService.get<'postgres' | 'mysql'>('DB_TYPE', 'postgres'),
    host: configService.get<string>('DB_HOST', 'localhost'),
    port: parseInt(configService.get<string>('DB_PORT', '5432'), 10),
    username: configService.get<string>('DB_USERNAME'),
    password,
    database: configService.get<string>('DB_NAME'),
    ssl:
      configService.get<string>('DB_SSL') === 'false'
        ? false
        : {
            rejectUnauthorized: false,
          },
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../migrations/*{.ts,.js}'],
    migrationsTableName: 'typeorm_migrations',
    synchronize: false,
  };
};
