import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SenderDomainController } from './sender-domain.controller';
import { SenderDomainService } from './sender-domain.service';
import { SenderDomain } from './entities/sender-domain.entity';
import { DnsRecord } from './entities/dns-record.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SenderDomain, DnsRecord])],
  controllers: [SenderDomainController],
  providers: [SenderDomainService],
  exports: [SenderDomainService],
})
export class SenderDomainModule {}
