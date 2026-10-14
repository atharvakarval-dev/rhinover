import * as dotenv from 'dotenv';
dotenv.config();
import { ConfigModule } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { Signer } from '@aws-sdk/rds-signer';

// Load the same named DB settings used by Nest without exposing their values.
void ConfigModule.forRoot({ isGlobal: true });

const dataSource = new DataSource({
  type: (process.env.DB_TYPE ?? 'postgres') as 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME,
  password: async () => {
    if (process.env.DB_USE_IAM_AUTH === 'true') {
      const signer = new Signer({
        region: process.env.AWS_REGION || 'us-east-1',
        hostname: process.env.DB_HOST || '',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        username: process.env.DB_USERNAME || '',
      });
      return signer.getAuthToken();
    }
    return process.env.DB_PASSWORD || '';
  },
  database: process.env.DB_NAME,
  ssl:
    process.env.DB_SSL === 'false'
      ? false
      : {
          rejectUnauthorized: false,
        },
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  migrationsTableName: 'typeorm_migrations',
  synchronize: false,
});

export default dataSource;
