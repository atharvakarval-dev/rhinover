import { Expose } from 'class-transformer';

export class SendEmailResponseDto {
    @Expose()
    emailId: number;

    @Expose()
    message: string;
}
