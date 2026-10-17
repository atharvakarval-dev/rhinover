import { IsNotEmpty, IsString, Length } from 'class-validator';

export class VerifyManualUtrDto {
  @IsNotEmpty()
  @IsString()
  orderId: string;

  @IsNotEmpty()
  @IsString()
  @Length(8, 32, { message: 'UTR reference must be between 8 and 32 characters' })
  utr: string;
}
