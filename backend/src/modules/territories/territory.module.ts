import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Territory } from './entities/territory.entity';
import { SalesTeam } from './entities/sales-team.entity';
import { User } from '../users/entities/user.entity';
import { Lead } from '../leads/entities/lead.entity';
import { TerritoryService } from './territory.service';
import { TerritoryController } from './territory.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Territory, SalesTeam, User, Lead])],
  controllers: [TerritoryController],
  providers: [TerritoryService],
  exports: [TerritoryService],
})
export class TerritoryModule {}
