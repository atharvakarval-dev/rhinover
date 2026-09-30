import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PipelineController } from './pipeline.controller';
import { PipelineService } from './pipeline.service';
import { Pipeline } from './entities/pipeline.entity';
import { Stage } from './entities/stage.entity';
import { Deal } from '../deals/entities/deal.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Pipeline, Stage, Deal])],
    controllers: [PipelineController],
    providers: [PipelineService],
    exports: [PipelineService],
})
export class PipelineModule { }