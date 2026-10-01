import { Expose, Type } from 'class-transformer';
import { Status } from '../enums/status.enum';
import { ServiceProvider } from '../enums/service-provider.enum';

class SenderDomainDto {
  @Expose()
  id: number;

  @Expose()
  domain: string;

  @Expose()
  status: Status;

  @Expose()
  serviceProvider: ServiceProvider;
}

export class ListSenderDomainResponseDto {
  @Expose()
  @Type(() => SenderDomainDto)
  senderDomains: SenderDomainDto[];

  @Expose()
  total: number;
}
