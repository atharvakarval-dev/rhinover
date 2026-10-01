import { Expose, Type } from 'class-transformer';
import { DnsRecordType } from '../enums/dns-record-type.enum';
import { Status } from '../enums/status.enum';
import { ServiceProvider } from '../enums/service-provider.enum';

class DnsRecordDto {
  @Expose()
  type: DnsRecordType;

  @Expose()
  name: string;

  @Expose()
  value: string;
}

export class SenderDomainResponseDto {
  @Expose()
  id: number;

  @Expose()
  domain: string;

  @Expose()
  status: Status;

  @Expose()
  serviceProvider: ServiceProvider;

  @Expose()
  @Type(() => DnsRecordDto)
  dnsRecords: DnsRecordDto[];
}
