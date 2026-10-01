import {
  BadRequestException,
  ConflictException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TrackableType } from './enums/trackable-type.enum';
import { DealService } from '../deals/deal.service';
import { CompanyService } from '../companies/company.service';
import { ContactService } from '../contacts/contact.service';
import { TaskService } from './task.service';
import { TaskAssociation } from './entities/task-association.entity';
import { CreateAssociationDto } from './dto/create-association.dto';
import { Deal } from '../deals/entities/deal.entity';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';

export type TrackableEntity = Deal | Company | Contact;

interface TrackableService {
  isValidIds(ids: number[]): Promise<boolean>;
  findByIds(ids: number[]): Promise<TrackableEntity[]>;
}

interface Trackable {
  trackableId: number;
  trackableType: TrackableType;
}

@Injectable()
export class TaskAssociationService {
  private readonly serviceMap: Record<TrackableType, TrackableService>;

  constructor(
    @InjectRepository(TaskAssociation)
    private readonly taskAssociationRepository: Repository<TaskAssociation>,
    @Inject(forwardRef(() => TaskService))
    private readonly taskService: TaskService,
    private readonly dealService: DealService,
    private readonly companyService: CompanyService,
    private readonly contactService: ContactService,
  ) {
    this.serviceMap = {
      [TrackableType.DEAL]: this.dealService,
      [TrackableType.COMPANY]: this.companyService,
      [TrackableType.CONTACT]: this.contactService,
    };
  }

  async validate(associations: Trackable[]): Promise<void> {
    const associationGroups = associations.reduce(
      (association, { trackableId, trackableType }) => {
        (association[trackableType] ||= []).push(trackableId);
        return association;
      },
      {} as Record<TrackableType, number[]>,
    );

    const promises = Object.values(TrackableType).map(async (trackableType) => {
      const trackableIds = associationGroups[trackableType];
      if (!trackableIds?.length) return;
      const service = this.serviceMap[trackableType];
      if (!service)
        throw new BadRequestException({
          message: `Unsupported ${trackableType.toLowerCase()} associations.`,
        });

      const isValid = await service.isValidIds(trackableIds);
      if (!isValid)
        throw new BadRequestException({
          message: `One or more ${trackableType.toLowerCase()} associations are invalid.`,
        });
    });
    await Promise.all(promises);
  }

  resolve(associations: TaskAssociation[]) {
    const associationGroups = associations.reduce(
      (association, { trackableId, trackableType }) => {
        (association[trackableType] ||= []).push(trackableId);
        return association;
      },
      {} as Record<TrackableType, number[]>,
    );

    const promises = Object.values(TrackableType).flatMap((trackableType) => {
      const trackableIds = associationGroups[trackableType];
      if (!trackableIds?.length) return [];
      const service = this.serviceMap[trackableType];
      return [
        service
          .findByIds(trackableIds)
          .then((entities) => [trackableType, entities] as const),
      ];
    });
    return promises;
  }

  async create(taskId: number, associationParams: CreateAssociationDto) {
    const { trackableId, trackableType } = associationParams;

    const [, , existingAssociation] = await Promise.all([
      this.taskService.findById(taskId),
      this.validate([associationParams]),
      this.taskAssociationRepository.findOne({
        where: { taskId, trackableId, trackableType },
      }),
    ]);

    if (existingAssociation)
      throw new ConflictException('Association already exists.');

    const association = this.taskAssociationRepository.create({
      taskId,
      trackableId,
      trackableType,
    });
    await this.taskAssociationRepository.save(association);

    return { id: association.id, message: 'Association created successfully.' };
  }

  async remove(taskId: number, associationId: number) {
    await this.taskService.findById(taskId);
    const result = await this.taskAssociationRepository.delete({
      id: associationId,
      taskId,
    });
    if (result.affected === 0)
      throw new NotFoundException(
        "The association you're trying to remove does not exist.",
      );
    return { message: 'Association removed successfully.' };
  }
}
