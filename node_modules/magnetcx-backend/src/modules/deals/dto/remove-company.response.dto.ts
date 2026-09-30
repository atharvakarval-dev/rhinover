import { Expose } from 'class-transformer';

export class RemoveCompanyResponseDto {
    @Expose()
    message: string;
}
