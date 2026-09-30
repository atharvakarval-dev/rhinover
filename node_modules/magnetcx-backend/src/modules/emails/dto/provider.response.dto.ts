import { Expose } from 'class-transformer';
import { EmailProvider } from '../enums/email-provider.enum';

export class ProviderResponseDto {
    @Expose()
    provider: EmailProvider;

    @Expose()
    authUrl?: string;
}
