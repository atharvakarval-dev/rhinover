import { Expose } from 'class-transformer';

export class UpdateOrganizationResponseDto {
    @Expose()
    message: string;
}
