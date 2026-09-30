import { IsNotEmpty, IsOptional, IsString, IsEnum } from 'class-validator';
import { ServiceProvider } from '../enums/service-provider.enum';

export class CreateSenderDomainDto{
    @IsString()
    @IsNotEmpty()
    domain: string;

    @IsEnum(ServiceProvider)
    @IsOptional()
    serviceProvider?: ServiceProvider;
}