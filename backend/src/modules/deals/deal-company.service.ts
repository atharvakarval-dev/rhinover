import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { DealCompany } from './entities/deal-company.entity';
import { Company } from '../companies/entities/company.entity';
import { DealService } from './deal.service';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { RecordAssociation } from '../associations/entities/record-association.entity';
import { AssociationObjectType } from '../associations/association-object-type.enum';

@Injectable()
export class DealCompanyService {
  constructor(
    @InjectRepository(DealCompany)
    private readonly dealCompanyRepository: Repository<DealCompany>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(RecordAssociation)
    private readonly associationRepository: Repository<RecordAssociation>,
    private readonly dealService: DealService,
    private readonly cls: ClsService,
  ) {}

  async assignCompanies(dealId: number, companyIds: number[]) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.dealService.findById(dealId);

    const companies = await this.companyRepository.find({
      where: {
        id: In(companyIds),
        organizationId: currentUser.organizationId,
      },
      select: ['id'],
    });
    companyIds = companies.map((company) => company.id);
    if (companyIds.length === 0)
      throw new BadRequestException('Unable to assign companies to the deal.');

    const existingCompanies = await this.dealCompanyRepository.find({
      where: {
        dealId,
        companyId: In(companyIds),
      },
      select: ['companyId'],
    });
    const existingCompanyIds = existingCompanies.map(
      (dealCompany) => dealCompany.companyId,
    );

    const assignableCompanyIds = companyIds.filter(
      (id) => !existingCompanyIds.includes(id),
    );
    if (assignableCompanyIds.length === 0)
      return {
        message: 'The selected companies are already linked to this deal.',
      };

    const assignableCompanies = assignableCompanyIds.map((companyId) => ({
      dealId,
      companyId,
    }));
    await this.dealCompanyRepository.save(assignableCompanies);
    const existingAssociations = await this.associationRepository.find({
      where: {
        organizationId: currentUser.organizationId,
        recordType: AssociationObjectType.COMPANY,
        recordId: In(assignableCompanyIds),
        associatedType: AssociationObjectType.DEAL,
        associatedId: dealId,
      },
      select: ['recordId'],
    });
    const associatedIds = new Set(
      existingAssociations.map((association) => association.recordId),
    );
    const missingAssociations = assignableCompanyIds
      .filter((companyId) => !associatedIds.has(companyId))
      .map((companyId) => ({
        organizationId: currentUser.organizationId,
        recordType: AssociationObjectType.COMPANY,
        recordId: companyId,
        associatedType: AssociationObjectType.DEAL,
        associatedId: dealId,
        createdBy: currentUser.id,
      }));
    if (missingAssociations.length > 0)
      await this.associationRepository.save(missingAssociations);
    return { message: 'Company(ies) assigned successfully.' };
  }

  async removeCompany(dealId: number, companyId: number) {
    await this.dealService.findById(dealId);
    const result = await this.dealCompanyRepository.delete({
      dealId,
      companyId,
    });
    if (result.affected === 0)
      throw new NotFoundException('Unable to remove company from the deal.');
    const organizationId = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    ).organizationId;
    await this.associationRepository.delete({
      organizationId,
      recordType: AssociationObjectType.COMPANY,
      recordId: companyId,
      associatedType: AssociationObjectType.DEAL,
      associatedId: dealId,
    });
    return { message: 'Company removed successfully.' };
  }
}
