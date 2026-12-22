import { ConfigService } from '@nestjs/config';
import { buildS3ClientConfig, getS3Bucket } from './aws-s3.config';

function makeConfig(values: Record<string, string | undefined>): ConfigService {
  return {
    get: jest.fn((key: string) => values[key]),
  } as unknown as ConfigService;
}

describe('aws-s3.config', () => {
  it('configures custom S3-compatible endpoint with safe checksum and path-style defaults', () => {
    const cfg = makeConfig({
      S3_ENDPOINT: 'https://storage.googleapis.com',
      S3_ACCESS_KEY_ID: 'hmac-key',
      S3_SECRET_ACCESS_KEY: 'hmac-secret',
      S3_BUCKET_NAME: 'rhinover-gcs',
    });

    const clientConfig = buildS3ClientConfig(cfg);
    expect(clientConfig.endpoint).toBe('https://storage.googleapis.com');
    expect(clientConfig.region).toBe('auto');
    expect(clientConfig.forcePathStyle).toBe(true);
    expect(clientConfig.requestChecksumCalculation).toBe('WHEN_REQUIRED');
    expect(clientConfig.responseChecksumValidation).toBe('WHEN_REQUIRED');
    expect(clientConfig.credentials).toEqual({
      accessKeyId: 'hmac-key',
      secretAccessKey: 'hmac-secret',
    });
    expect(getS3Bucket(cfg)).toBe('rhinover-gcs');
  });

  it('respects S3_FORCE_PATH_STYLE=false when explicitly disabled', () => {
    const cfg = makeConfig({
      S3_ENDPOINT: 'https://account.r2.cloudflarestorage.com',
      S3_REGION: 'auto',
      S3_FORCE_PATH_STYLE: 'false',
    });

    const clientConfig = buildS3ClientConfig(cfg);
    expect(clientConfig.forcePathStyle).toBe(false);
  });

  it('falls back to standard AWS settings when no custom endpoint is set', () => {
    const cfg = makeConfig({
      AWS_REGION: 'eu-west-1',
      AWS_ACCESS_KEY_ID: 'aws-key',
      AWS_SECRET_ACCESS_KEY: 'aws-secret',
      AWS_S3_BUCKET_NAME: 'legacy-bucket',
    });

    const clientConfig = buildS3ClientConfig(cfg);
    expect(clientConfig.endpoint).toBeUndefined();
    expect(clientConfig.region).toBe('eu-west-1');
    expect(clientConfig.forcePathStyle).toBeUndefined();
    expect(clientConfig.credentials).toEqual({
      accessKeyId: 'aws-key',
      secretAccessKey: 'aws-secret',
    });
    expect(getS3Bucket(cfg)).toBe('legacy-bucket');
  });
});
