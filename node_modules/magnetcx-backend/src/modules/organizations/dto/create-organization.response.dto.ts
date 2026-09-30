import { Expose } from 'class-transformer';

export class CreateOrganizationResponseDto {
    @Expose()
    token: string;

    @Expose()
    message: string;
}