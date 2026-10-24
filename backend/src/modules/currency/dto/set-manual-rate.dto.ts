import { IsNotEmpty, IsNumber, IsPositive, IsString, Length } from 'class-validator';

export class SetManualRateDto {
  @IsNotEmpty()
  @IsString()
  @Length(3, 3)
  code: string;

  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  rate: number;
}
