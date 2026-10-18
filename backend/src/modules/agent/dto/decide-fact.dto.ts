import { IsEnum, IsNotEmpty } from 'class-validator';
import { FactStatus } from '../entities/contact-fact.entity';

export class DecideFactDto {
  @IsNotEmpty()
  @IsEnum(FactStatus)
  status: FactStatus;
}
