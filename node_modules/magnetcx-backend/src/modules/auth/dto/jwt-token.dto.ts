import { IsNumber } from 'class-validator';

export class JwtTokenDto {
    @IsNumber()
    id: number;
    
    @IsNumber()
    organizationId: number;
}