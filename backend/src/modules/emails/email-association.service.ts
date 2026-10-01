import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { TrackableType } from './enums/trackable-type.enum';
import { DealService } from '../deals/deal.service';
import { CompanyService } from '../companies/company.service';
import { ContactService } from '../contacts/contact.service';
import { EmailAssociation } from './entities/email-association.entity';
import { Email } from './entities/email.entity';
import { EmailAssociationDto } from './dto/base-email.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { Deal } from '../deals/entities/deal.entity';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';

type TrackableEntity = Deal | Company | Contact;

interface TrackableService {
  isValidIds(ids: number[]): Promise<boolean>;
  findByIds(ids: number[]): Promise<TrackableEntity[]>;
}

interface Trackable {
  trackableId: number;
  trackableType: TrackableType;
}

@Injectable()
export class EmailAssociationService {
  private readonly serviceMap: Record<TrackableType, TrackableService>;

  constructor(
    @InjectRepository(EmailAssociation)
    private readonly emailAssociationRepository: Repository<EmailAssociation>,
    @InjectRepository(Email)
    private readonly emailRepository: Repository<Email>,
    private readonly dealService: DealService,
    private readonly companyService: CompanyService,
    private readonly contactService: ContactService,
    private readonly cls: ClsService,
  ) {
    this.serviceMap = {
      [TrackableType.DEAL]: this.dealService,
      [TrackableType.COMPANY]: this.companyService,
      [TrackableType.CONTACT]: this.contactService,
    };
  }

  async validate(associations: Trackable[]): Promise<void> {
    const associationGroups: Partial<Record<TrackableType, number[]>> = {};
    for (const { trackableId, trackableType } of associations) {
      (associationGroups[trackableType] ||= []).push(trackableId);
    }

    const promises = Object.values(TrackableType).map(async (trackableType) => {
      const trackableIds = associationGroups[trackableType];
      if (!trackableIds?.length) return;
      const service = this.serviceMap[trackableType];
      if (!service)
        throw new BadRequestException(
          `Unsupported ${trackableType.toLowerCase()} associations.`,
        );

      const isValid = await service.isValidIds(trackableIds);
      if (!isValid)
        throw new BadRequestException(
          `One or more ${trackableType.toLowerCase()} associations are invalid.`,
        );
    });
    await Promise.all(promises);
  }

  resolve(associations: EmailAssociation[]) {
    const associationGroups: Partial<Record<TrackableType, number[]>> = {};
    for (const { trackableId, trackableType } of associations) {
      (associationGroups[trackableType] ||= []).push(trackableId);
    }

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

  async create(emailId: number, params: EmailAssociationDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { trackableId, trackableType } = params;

    const [, , existingAssociation] = await Promise.all([
      this.findEmailById(emailId, currentUser.organizationId),
      this.validate([params]),
      this.emailAssociationRepository.findOne({
        where: { emailId, trackableId, trackableType },
      }),
    ]);

    if (existingAssociation)
      throw new ConflictException('Association already exists.');

    const association = this.emailAssociationRepository.create({
      emailId,
      trackableId,
      trackableType,
    });
    await this.emailAssociationRepository.save(association);

    return { message: 'Association created successfully.' };
  }

  async remove(emailId: number, associationId: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.findEmailById(emailId, currentUser.organizationId);
    const result = await this.emailAssociationRepository.delete({
      id: associationId,
      emailId,
    });
    if (result.affected === 0)
      throw new NotFoundException(
        'The association you are trying to remove does not exist.',
      );
    return { message: 'Association removed successfully.' };
  }

  private async findEmailById(
    emailId: number,
    organizationId: number,
  ): Promise<Email> {
    const email = await this.emailRepository.findOne({
      where: { id: emailId, organizationId },
    });
    if (!email) throw new NotFoundException('Email not found.');
    return email;
  }
}
