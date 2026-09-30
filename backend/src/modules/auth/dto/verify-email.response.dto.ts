import { Expose } from 'class-transformer';

export class VerifyEmailResponseDto {
    @Expose()
    message: string;
}