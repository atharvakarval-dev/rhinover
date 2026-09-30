import { Expose } from 'class-transformer';

export class SwitchOrganizationResponseDto {
    @Expose()
    token: string;
}