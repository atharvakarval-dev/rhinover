import { Expose, Type } from 'class-transformer';
import { EmailAccountResponseDto } from './email-account.response.dto';

export class ListEmailAccountResponseDto {
    @Expose()
    @Type(() => EmailAccountResponseDto)
    accounts: EmailAccountResponseDto[];
}