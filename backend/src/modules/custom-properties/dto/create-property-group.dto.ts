import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreatePropertyGroupDto {
  @IsString()
  @MaxLength(120)
  name: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
