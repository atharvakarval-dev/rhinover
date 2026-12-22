import { ConfigService } from '@nestjs/config';
import { S3Client, S3ClientConfig } from '@aws-sdk/client-s3';

export const buildS3ClientConfig = (
  configService: ConfigService,
): S3ClientConfig => {
  const endpoint =
    configService.get<string>('S3_ENDPOINT') ||
    configService.get<string>('AWS_S3_ENDPOINT') ||
    '';

  const region =
    configService.get<string>('S3_REGION') ||
    configService.get<string>('AWS_S3_REGION') ||
    configService.get<string>('AWS_REGION') ||
    (endpoint ? 'auto' : 'us-east-1');

  const accessKeyId =
    configService.get<string>('S3_ACCESS_KEY_ID') ||
    configService.get<string>('AWS_S3_ACCESS_KEY_ID') ||
    configService.get<string>('AWS_ACCESS_KEY_ID') ||
    '';

  const secretAccessKey =
    configService.get<string>('S3_SECRET_ACCESS_KEY') ||
    configService.get<string>('AWS_S3_SECRET_ACCESS_KEY') ||
    configService.get<string>('AWS_SECRET_ACCESS_KEY') ||
    '';

  const clientConfig: S3ClientConfig = { region };

  if (endpoint) {
    clientConfig.endpoint = endpoint;
    clientConfig.forcePathStyle =
      configService.get<string>('S3_FORCE_PATH_STYLE') !== 'false';
    clientConfig.requestChecksumCalculation = 'WHEN_REQUIRED';
    clientConfig.responseChecksumValidation = 'WHEN_REQUIRED';
  }

  if (accessKeyId && secretAccessKey) {
    clientConfig.credentials = {
      accessKeyId,
      secretAccessKey,
    };
  }

  return clientConfig;
};

export const getS3Client = (configService: ConfigService): S3Client => {
  return new S3Client(buildS3ClientConfig(configService));
};

export const getS3Bucket = (configService: ConfigService): string => {
  return (
    configService.get<string>('S3_BUCKET_NAME') ||
    configService.get<string>('AWS_S3_BUCKET_NAME') ||
    'rhinover-file-storage'
  );
};
