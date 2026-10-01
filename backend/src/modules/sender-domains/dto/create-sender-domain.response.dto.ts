import { Expose } from 'class-transformer';

export class CreateSenderDomainResponseDto {
  @Expose()
  message: string;
}
