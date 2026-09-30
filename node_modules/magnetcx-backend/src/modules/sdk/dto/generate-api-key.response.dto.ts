import { Expose } from 'class-transformer';

export class GenerateApiKeyResponseDto {
    @Expose()
    apiKey: string;
}
