import { IsNumber } from 'class-validator';

export class SwitchOrganizationDto {
    @IsNumber()
    organizationId: number;
}
