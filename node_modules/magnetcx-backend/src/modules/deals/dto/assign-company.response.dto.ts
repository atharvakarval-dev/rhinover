import { Expose } from 'class-transformer';

export class AssignCompanyResponseDto {
    @Expose()
    message: string;
}
