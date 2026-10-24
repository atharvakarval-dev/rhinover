import { IsNotEmpty, IsString, Length } from 'class-validator';

export class SetReportingCurrencyDto {
  @IsNotEmpty()
  @IsString()
  @Length(3, 3)
  code: string;
}
