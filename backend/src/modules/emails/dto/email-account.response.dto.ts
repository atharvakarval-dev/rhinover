import { Expose } from 'class-transformer';

export class EmailAccountResponseDto {
    @Expose()
    id: number;

    @Expose()
    email: string;

    @Expose()
    provider: string;
}
