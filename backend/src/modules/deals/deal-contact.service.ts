import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { DealContact } from './entities/deal-contact.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { DealService } from './deal.service';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { RecordAssociation } from '../associations/entities/record-association.entity';
import { AssociationObjectType } from '../associations/association-object-type.enum';

@Injectable()
export class DealContactService {
  constructor(
    @InjectRepository(DealContact)
    private readonly dealContactRepository: Repository<DealContact>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(RecordAssociation)
    private readonly associationRepository: Repository<RecordAssociation>,
    private readonly dealService: DealService,
    private readonly cls: ClsService,
  ) {}

  async assignContacts(dealId: number, contactIds: number[]) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.dealService.findById(dealId);

    const contacts = await this.contactRepository.find({
      where: {
        id: In(contactIds),
        organizationId: currentUser.organizationId,
      },
      select: ['id'],
    });
    contactIds = contacts.map((contact) => contact.id);
    if (contactIds.length === 0)
      throw new BadRequestException('Unable to assign contacts to the deal.');

    const existingContacts = await this.dealContactRepository.find({
      where: {
        dealId,
        contactId: In(contactIds),
      },
      select: ['contactId'],
    });
    const existingContactIds = existingContacts.map(
      (dealContact) => dealContact.contactId,
    );

    const assignableContactIds = contactIds.filter(
      (id) => !existingContactIds.includes(id),
    );
    if (assignableContactIds.length === 0)
      return {
        message: 'The selected contacts are already linked to this deal.',
      };

    const assignableContacts = assignableContactIds.map((contactId) => ({
      dealId,
      contactId,
    }));
    await this.dealContactRepository.save(assignableContacts);
    const existingAssociations = await this.associationRepository.find({
      where: {
        organizationId: currentUser.organizationId,
        recordType: AssociationObjectType.CONTACT,
        recordId: In(assignableContactIds),
        associatedType: AssociationObjectType.DEAL,
        associatedId: dealId,
      },
      select: ['recordId'],
    });
    const associatedIds = new Set(
      existingAssociations.map((association) => association.recordId),
    );
    const missingAssociations = assignableContactIds
      .filter((contactId) => !associatedIds.has(contactId))
      .map((contactId) => ({
        organizationId: currentUser.organizationId,
        recordType: AssociationObjectType.CONTACT,
        recordId: contactId,
        associatedType: AssociationObjectType.DEAL,
        associatedId: dealId,
        createdBy: currentUser.id,
      }));
    if (missingAssociations.length > 0)
      await this.associationRepository.save(missingAssociations);
    return { message: 'Contact(s) assigned successfully.' };
  }

  async removeContact(dealId: number, contactId: number) {
    await this.dealService.findById(dealId);
    const result = await this.dealContactRepository.delete({
      dealId,
      contactId,
    });
    if (result.affected === 0)
      throw new NotFoundException('Unable to remove contact from the deal.');
    const organizationId = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    ).organizationId;
    await this.associationRepository.delete({
      organizationId,
      recordType: AssociationObjectType.CONTACT,
      recordId: contactId,
      associatedType: AssociationObjectType.DEAL,
      associatedId: dealId,
    });
    return { message: 'Contact removed successfully.' };
  }

  async updateContactRole(
    dealId: number,
    contactId: number,
    params: { buyingRole?: string; isPrimary?: boolean },
  ) {
    await this.dealService.findById(dealId);
    const dealContact = await this.dealContactRepository.findOne({
      where: { dealId, contactId },
    });
    if (!dealContact)
      throw new NotFoundException('Contact is not linked to this deal.');

    if (params.buyingRole !== undefined)
      dealContact.buyingRole = params.buyingRole;
    if (params.isPrimary !== undefined)
      dealContact.isPrimary = params.isPrimary;
    await this.dealContactRepository.save(dealContact);
    const organizationId = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    ).organizationId;
    const association = await this.associationRepository.findOne({
      where: {
        organizationId,
        recordType: AssociationObjectType.CONTACT,
        recordId: contactId,
        associatedType: AssociationObjectType.DEAL,
        associatedId: dealId,
      },
    });
    if (association) {
      association.metadata = {
        ...association.metadata,
        ...(params.buyingRole !== undefined && {
          buyingRole: params.buyingRole,
        }),
        ...(params.isPrimary !== undefined && { isPrimary: params.isPrimary }),
      };
      await this.associationRepository.save(association);
    }
    return { message: 'Contact role has been updated successfully.' };
  }
}
