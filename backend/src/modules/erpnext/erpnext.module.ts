import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ErpnextSettings } from './entities/erpnext-settings.entity';
import { ErpnextSyncLog } from './entities/erpnext-sync-log.entity';
import { Product } from '../products/entities/product.entity';
import { Deal } from '../deals/entities/deal.entity';
import { ErpnextClientService } from './erpnext-client.service';
import { ErpnextService } from './erpnext.service';
import { ErpnextController } from './erpnext.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ErpnextSettings,
      ErpnextSyncLog,
      Product,
      Deal,
    ]),
  ],
  controllers: [ErpnextController],
  providers: [ErpnextClientService, ErpnextService],
  exports: [ErpnextService, ErpnextClientService],
})
export class ErpnextModule {}
