import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateEnquiryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name: string;

  @IsEmail()
  @MaxLength(254)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  businessName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  industry?: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  teamSize?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  workflow?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  currentTools?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  goals?: string;
}
