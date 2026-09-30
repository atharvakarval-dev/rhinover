import { Expose } from 'class-transformer';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateDealContactDto {
    /** One of the CRM BuyingRole values (Champion, Economic Buyer, ...). */
    @IsString()
    @IsOptional()
    buyingRole?: string;

    @IsBoolean()
    @IsOptional()
    isPrimary?: boolean;
}

export class UpdateDealContactResponseDto {
    @Expose()
    message: string;
}
