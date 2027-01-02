import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, ILike, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Pipeline } from './entities/pipeline.entity';
import { Stage } from './entities/stage.entity';
import { CreatePipelineDto } from './dto/create-pipeline.dto';
import { UpdatePipelineDto } from './dto/update-pipeline.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { ListPipelineDto } from './dto/list-pipeline.dto';
import { Deal } from '../deals/entities/deal.entity';

@Injectable()
export class PipelineService {
  constructor(
    private readonly cls: ClsService,
    private readonly dataSource: DataSource,
    @InjectRepository(Pipeline)
    private pipelineRepository: Repository<Pipeline>,
    @InjectRepository(Stage)
    private stageRepository: Repository<Stage>,
    @InjectRepository(Deal)
    private dealRepository: Repository<Deal>,
  ) {}

  async create(createPipelineParams: CreatePipelineDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.dataSource.transaction(async manager => {
      await manager.query('SELECT pg_advisory_xact_lock($1, 927514)', [currentUser.organizationId]);
      const [subscription] = await manager.query(
        "SELECT max_pipelines FROM crm_subscriptions WHERE organization_id = $1 AND status IN ('ACTIVE', 'TRIAL')",
        [currentUser.organizationId],
      );
      const limit = Number(subscription?.max_pipelines ?? 1);
      const repository = manager.getRepository(Pipeline);
      if (await repository.countBy({ organizationId: currentUser.organizationId }) >= limit) {
        throw new BadRequestException('Your plan pipeline limit has been reached.');
      }
      const pipeline = repository.create({
        name: createPipelineParams.name,
        organizationId: currentUser.organizationId,
      });
      pipeline.stages = createPipelineParams.stages.map(stage => manager.getRepository(Stage).create(stage));
      await repository.save(pipeline);
    });
    return { message: 'Pipeline has been created successfully.' };
  }

  async search(query: string) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const pipelines = await this.pipelineRepository.find({
      where: {
        organizationId: currentUser.organizationId,
        name: ILike(`%${query}%`),
      },
      relations: ['stages'],
      take: 20,
      skip: 0,
      order: { name: 'ASC' },
    });
    pipelines.forEach((pipeline) => {
      pipeline.stages?.sort(
        (stageA, stageB) => stageA.sequenceNo - stageB.sequenceNo,
      );
    });
    return pipelines;
  }

  async findAll(params: ListPipelineDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query } = params.filter || {};
    const filter = {
      organizationId: currentUser.organizationId,
      ...(query && { name: ILike(`%${query}%`) }),
    };
    const [pipelines, total] = await this.pipelineRepository.findAndCount({
      where: filter,
      take: params.take,
      skip: params.skip,
      order: { createdAt: 'DESC' },
      relations: ['stages'],
    });
    pipelines.forEach((pipeline) => {
      pipeline.stages?.sort(
        (stageA, stageB) => stageA.sequenceNo - stageB.sequenceNo,
      );
    });
    return { pipelines, total };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const pipeline = await this.pipelineRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      relations: ['stages'],
      order: {
        stages: { sequenceNo: 'ASC' },
      },
    });
    if (!pipeline) throw new NotFoundException('Pipeline not found.');
    return pipeline;
  }

  async update(id: number, updatePipelineParams: UpdatePipelineDto) {
    const pipeline = await this.findOne(id);
    pipeline.name = updatePipelineParams.name;
    const existingStageIds = new Set(pipeline.stages.map((stage) => stage.id));
    const requestedStageIds = updatePipelineParams.stages.flatMap((stage) =>
      stage.id ? [stage.id] : [],
    );
    if (
      new Set(requestedStageIds).size !== requestedStageIds.length ||
      requestedStageIds.some((stageId) => !existingStageIds.has(stageId))
    ) {
      throw new BadRequestException('One or more pipeline stages are invalid.');
    }
    pipeline.stages = updatePipelineParams.stages.map((stageDto) => {
      if (stageDto.id) {
        const stage = pipeline.stages.find((stage) => stage.id === stageDto.id);
        if (stage) {
          Object.assign(stage, stageDto);
          return stage;
        }
      }
      return this.stageRepository.create(stageDto);
    });
    await this.pipelineRepository.save(pipeline);
    return { message: 'Pipeline updated successfully.' };
  }

  async remove(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const pipeline = await this.findOne(id);

    const hasDeals = await this.dealRepository.exists({
      where: { pipelineId: id, organizationId: currentUser.organizationId },
    });
    if (hasDeals)
      throw new BadRequestException(
        'Pipeline cannot be deleted as it has associated deals.',
      );

    await this.pipelineRepository.remove(pipeline);
    return { message: 'Pipeline deleted successfully.' };
  }
}
