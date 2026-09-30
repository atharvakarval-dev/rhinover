import { Expose } from 'class-transformer';

export class ResendOtpResponseDto {
    @Expose()
    message: string;
}