import { IsOptional, IsString } from 'class-validator';

export class SimulateRouteDto {
  @IsOptional()
  @IsString()
  territory?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  industry?: string;
}
