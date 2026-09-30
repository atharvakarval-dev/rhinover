import { Expose } from 'class-transformer';

export class RegisterSmtpAccountResponseDto {
    @Expose()
    email: string;

    @Expose()
    accountId?: number;

    @Expose()
    message: string;
}
