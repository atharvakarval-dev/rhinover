import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { RDSClient, GenerateDbAuthTokenCommand } from '@aws-sdk/client-rds';

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

async function getIamAuthToken(
  configService: ConfigService,
): Promise<string | undefined> {
  const useIamAuth = configService.get<string>('DB_USE_IAM_AUTH') === 'true';
  if (!useIamAuth) {
    return configService.get<string>('DB_PASSWORD');
  }

  const now = Date.now();
  if (cachedToken && now < tokenExpiry - 60000) {
    return cachedToken;
  }

  const region = configService.get<string>('AWS_REGION', 'us-east-1');
  const hostname = configService.get<string>('DB_HOST');
  const port = parseInt(configService.get<string>('DB_PORT', '5432'), 10);
  const username = configService.get<string>('DB_USERNAME');

  const client = new RDSClient({ region });
  const command = new GenerateDbAuthTokenCommand({
    hostname,
    port,
    username,
    region,
  });

  try {
    cachedToken = await client.send(command);
    tokenExpiry = now + 900000;
    return cachedToken;
  } catch (error) {
    console.error('Failed to generate IAM auth token:', error);
    return configService.get<string>('DB_PASSWORD');
  }
}

export const getTypeOrmConfig = async (
  configService: ConfigService,
): Promise<TypeOrmModuleOptions> => {
  const password = await getIamAuthToken(configService);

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
