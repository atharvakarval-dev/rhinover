import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ClarifyDto {
  @IsNotEmpty()
  @IsString()
  optionId: string;

  @IsOptional()
  @IsString()
  field?: string;

  @IsOptional()
  @IsString()
  value?: string;
}
