import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import { IsNull, Repository } from 'typeorm';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { DealCompany } from '../deals/entities/deal-company.entity';
import { DealContact } from '../deals/entities/deal-contact.entity';
import { AssociationObjectType } from './association-object-type.enum';
import { CreateRecordAssociationDto } from './dto/create-record-association.dto';
import { RecordAssociation } from './entities/record-association.entity';

@Injectable()
export class AssociationService {
  constructor(
    @InjectRepository(RecordAssociation)
    private readonly associationRepository: Repository<RecordAssociation>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(DealCompany)
    private readonly dealCompanyRepository: Repository<DealCompany>,
    @InjectRepository(DealContact)
    private readonly dealContactRepository: Repository<DealContact>,
    private readonly cls: ClsService,
  ) {}

  async create(params: CreateRecordAssociationDto) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const organizationId = user.organizationId;
    if (!this.isSupportedPair(params.recordType, params.associatedType)) {
      throw new BadRequestException(
        'Only contact-company, deal-contact, and deal-company associations are supported.',
      );
    }
    if (
      params.recordType === params.associatedType &&
      params.recordId === params.associatedId
    ) {
      throw new BadRequestException(
        'A record cannot be associated with itself.',
      );
    }

    await Promise.all([
      this.assertRecordInOrganization(
        params.recordType,
        params.recordId,
        organizationId,
      ),
      this.assertRecordInOrganization(
        params.associatedType,
        params.associatedId,
        organizationId,
      ),
    ]);

    const [recordType, recordId, associatedType, associatedId] =
      this.normalize(params);
    const exists = await this.associationRepository.findOne({
      where: {
        organizationId,
        recordType,
        recordId,
        associatedType,
        associatedId,
      },
    });
    if (exists) {
      await this.syncLegacyAssociation(exists, true);
      return exists;
    }

    const association = this.associationRepository.create({
      organizationId,
      recordType,
      recordId,
      associatedType,
      associatedId,
      metadata: params.metadata ?? null,
      createdBy: user.id,
    });
    const saved = await this.associationRepository.save(association);
    await this.syncLegacyAssociation(saved, true);
    return saved;
  }

  async findForRecord(recordType: AssociationObjectType, recordId: number) {
    const organizationId = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    ).organizationId;
    await this.assertRecordInOrganization(recordType, recordId, organizationId);
    const [asRecord, asAssociated] = await Promise.all([
      this.associationRepository.find({
        where: { organizationId, recordType, recordId },
        order: { createdAt: 'ASC' },
      }),
      this.associationRepository.find({
        where: {
          organizationId,
          associatedType: recordType,
          associatedId: recordId,
        },
        order: { createdAt: 'ASC' },
      }),
    ]);
    const activeAssociations = await Promise.all(
      [...asRecord, ...asAssociated].map(async (association) => {
        const isForward =
          association.recordType === recordType &&
          association.recordId === recordId;
        const targetType = isForward
          ? association.associatedType
          : association.recordType;
        const targetId = isForward
          ? association.associatedId
          : association.recordId;
        return (await this.isActiveRecord(targetType, targetId, organizationId))
          ? association
          : null;
      }),
    );
    return activeAssociations.filter(
      (association): association is RecordAssociation => association !== null,
    );
  }

  async remove(id: number) {
    const organizationId = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    ).organizationId;
    const association = await this.associationRepository.findOne({
      where: { id, organizationId },
    });
    if (!association) throw new NotFoundException('Association not found.');
    await this.syncLegacyAssociation(association, false);
    await this.associationRepository.remove(association);
    return { id };
  }

  private async assertRecordInOrganization(
    type: AssociationObjectType,
    id: number,
    organizationId: number,
  ) {
    const repositories = {
      [AssociationObjectType.CONTACT]: this.contactRepository,
      [AssociationObjectType.COMPANY]: this.companyRepository,
      [AssociationObjectType.DEAL]: this.dealRepository,
    };
    const record = await repositories[type].findOne({
      where: { id, organizationId, deletedAt: IsNull() },
      select: ['id'],
    });
    if (!record) throw new NotFoundException('Record not found.');
  }

  private isSupportedPair(
    first: AssociationObjectType,
    second: AssociationObjectType,
  ) {
    return (
      first !== second &&
      (first === AssociationObjectType.CONTACT ||
        second === AssociationObjectType.CONTACT ||
        first === AssociationObjectType.COMPANY ||
        second === AssociationObjectType.COMPANY)
    );
  }

  private normalize(params: CreateRecordAssociationDto) {
    const pairOrder: Record<AssociationObjectType, number> = {
      [AssociationObjectType.CONTACT]: 0,
      [AssociationObjectType.COMPANY]: 1,
      [AssociationObjectType.DEAL]: 2,
    };
    if (pairOrder[params.recordType] <= pairOrder[params.associatedType]) {
      return [
        params.recordType,
        params.recordId,
        params.associatedType,
        params.associatedId,
      ] as const;
    }
    return [
      params.associatedType,
      params.associatedId,
      params.recordType,
      params.recordId,
    ] as const;
  }

  private async syncLegacyAssociation(
    association: RecordAssociation,
    add: boolean,
  ) {
    const {
      organizationId,
      recordType,
      recordId,
      associatedType,
      associatedId,
    } = association;
    const types = [recordType, associatedType];
    const dealId =
      recordType === AssociationObjectType.DEAL
        ? recordId
        : associatedType === AssociationObjectType.DEAL
          ? associatedId
          : undefined;
    const otherId = dealId === recordId ? associatedId : recordId;

    if (dealId && types.includes(AssociationObjectType.COMPANY)) {
      if (add) {
        const existing = await this.dealCompanyRepository.findOne({
          where: { dealId, companyId: otherId },
        });
        if (!existing)
          await this.dealCompanyRepository.save({ dealId, companyId: otherId });
      } else {
        await this.dealCompanyRepository.delete({ dealId, companyId: otherId });
      }
      return;
    }

    if (dealId && types.includes(AssociationObjectType.CONTACT)) {
      if (add) {
        const existing = await this.dealContactRepository.findOne({
          where: { dealId, contactId: otherId },
        });
        if (!existing)
          await this.dealContactRepository.save({ dealId, contactId: otherId });
      } else {
        await this.dealContactRepository.delete({ dealId, contactId: otherId });
      }
      return;
    }

    if (types.includes(AssociationObjectType.CONTACT) && add) {
      const contactId =
        recordType === AssociationObjectType.CONTACT ? recordId : associatedId;
      const companyId =
        recordType === AssociationObjectType.COMPANY ? recordId : associatedId;
      await this.contactRepository
        .createQueryBuilder()
        .update(Contact)
        .set({ companyId })
        .where('id = :contactId AND organization_id = :organizationId', {
          contactId,
          organizationId,
        })
        .andWhere('deleted_at IS NULL')
        .andWhere('company_id IS NULL')
        .execute();
    } else if (types.includes(AssociationObjectType.CONTACT)) {
      const contactId =
        recordType === AssociationObjectType.CONTACT ? recordId : associatedId;
      const companyId =
        recordType === AssociationObjectType.COMPANY ? recordId : associatedId;
      await this.contactRepository.update(
        { id: contactId, organizationId, companyId, deletedAt: IsNull() },
        { companyId: null },
      );
    }
  }

  private async isActiveRecord(
    type: AssociationObjectType,
    id: number,
    organizationId: number,
  ): Promise<boolean> {
    const repositories = {
      [AssociationObjectType.CONTACT]: this.contactRepository,
      [AssociationObjectType.COMPANY]: this.companyRepository,
      [AssociationObjectType.DEAL]: this.dealRepository,
    };
    return Boolean(
      await repositories[type].findOne({
        where: { id, organizationId, deletedAt: IsNull() },
        select: ['id'],
      }),
    );
  }
}
