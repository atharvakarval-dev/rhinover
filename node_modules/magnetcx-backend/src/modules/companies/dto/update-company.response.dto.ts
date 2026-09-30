import { Expose } from 'class-transformer';

export class UpdateCompanyResponseDto {
    @Expose()
    message: string
}