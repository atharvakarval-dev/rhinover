import { SESClient } from '@aws-sdk/client-ses';
import { ConfigService } from '@nestjs/config';

export const getSesClient = (configService: ConfigService) => {
    return new SESClient([{
        region: configService.get<string>('AWS_REGION'),
        credentials: {
            accessKeyId: configService.get<string>('AWS_ACCESS_KEY_ID'),
            secretAccessKey: configService.get<string>('AWS_SECRET_ACCESS_KEY'),
        },
    }]);
};
