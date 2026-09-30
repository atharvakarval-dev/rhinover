import { ConfigService } from '@nestjs/config';
import { S3Client } from '@aws-sdk/client-s3';

export const getS3Client = (configService: ConfigService): S3Client => {
    return new S3Client({
        region: configService.get<string>('AWS_S3_REGION'),
        credentials: {
            accessKeyId: configService.get<string>('AWS_S3_ACCESS_KEY_ID') || '',
            secretAccessKey: configService.get<string>('AWS_S3_SECRET_ACCESS_KEY') || '',
        },
    });
};

export const getS3Bucket = (configService: ConfigService): string => {
    return configService.get<string>('AWS_S3_BUCKET_NAME') || '';
};
