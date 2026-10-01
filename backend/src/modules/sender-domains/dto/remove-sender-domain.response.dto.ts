import { Expose } from 'class-transformer';

export class RemoveSenderDomainResponseDto {
  @Expose()
  message: string;
}
