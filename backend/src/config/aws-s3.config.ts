import { ConfigService } from '@nestjs/config';
import { S3Client } from '@aws-sdk/client-s3';

export const getS3Client = (configService: ConfigService): S3Client => {
  const region =
    configService.get<string>('AWS_S3_REGION') ||
    configService.get<string>('AWS_REGION') ||
    'us-east-1';

  const accessKeyId =
    configService.get<string>('AWS_S3_ACCESS_KEY_ID') ||
    configService.get<string>('AWS_ACCESS_KEY_ID') ||
    '';

  const secretAccessKey =
    configService.get<string>('AWS_S3_SECRET_ACCESS_KEY') ||
    configService.get<string>('AWS_SECRET_ACCESS_KEY') ||
    '';

  const clientConfig: Record<string, unknown> = { region };

  if (accessKeyId && secretAccessKey) {
    clientConfig.credentials = {
      accessKeyId,
      secretAccessKey,
    };
  }

  return new S3Client(clientConfig);
};

export const getS3Bucket = (configService: ConfigService): string => {
  return (
    configService.get<string>('AWS_S3_BUCKET_NAME') ||
    'rhinover-file-storage'
  );
};
