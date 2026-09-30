import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Contact } from './entities/contact.entity';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { Auth } from '../../common/enums/auth.enum';
import { ListContactDto } from './dto/list-contact.dto';
import { SearchContactDto } from './dto/search-contact.dto';

@Injectable()
export class ContactService {
    constructor(
        @InjectRepository(Contact)
        private contactRepository: Repository<Contact>,
        private readonly cls: ClsService,
    ) { }

    async create(createContactParams: CreateContactDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const existing = await this.contactRepository.findOne({
            where: {
                email: createContactParams.email,
                organizationId: currentUser.organizationId
            }
        });
        if (existing) throw new ConflictException('Email already exists.');
        const contact = await this.contactRepository.save({
            ...createContactParams,
            organizationId: currentUser.organizationId
        });
        return { message: "Contact has been created successfully.", contact };
    }

    async search(params: SearchContactDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const { query } = params.filter || {}
        const queryBuilder = this.contactRepository.createQueryBuilder('contacts')
            .where('contacts.organizationId = :organizationId', { organizationId: currentUser.organizationId })
            .orderBy('contacts.firstName', 'ASC')
            .take(params.take)
            .skip(params.skip);

            if(query) {
                queryBuilder.andWhere(`(
                    contacts.firstName ILIKE :query OR
                    contacts.lastName ILIKE :query OR
                    contacts.email ILIKE :query OR
                    contacts.contactNumber ILIKE :query OR
                    CONCAT(contacts.firstName, ' ', contacts.lastName) ILIKE :query OR
                    CONCAT(contacts.lastName, ' ', contacts.firstName) ILIKE :query
                )`, { query: `%${query}%` })
            }

            const [contacts, total] = await queryBuilder.getManyAndCount();
            return { contacts, total };
    }

    async findAll(params: ListContactDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const { query, ownerId, companyId } = params.filter || {};
        const queryBuilder = this.contactRepository.createQueryBuilder('contacts')
            .where('contacts.organizationId = :organizationId', { organizationId: currentUser.organizationId })
            .leftJoinAndSelect('contacts.owner', 'owner')
            .orderBy('contacts.createdAt', 'DESC')
            .take(params.take)
            .skip(params.skip);

        if (ownerId) queryBuilder.andWhere('contacts.ownerId = :ownerId', { ownerId });
        if (companyId) queryBuilder.andWhere('contacts.companyId = :companyId', { companyId });
        if (query) {
            queryBuilder.andWhere(`(
                contacts.firstName ILIKE :query OR
                contacts.lastName ILIKE :query OR
                contacts.email ILIKE :query OR
                contacts.contactNumber ILIKE :query OR
                CONCAT(contacts.firstName, ' ', contacts.lastName) ILIKE :query OR
                CONCAT(contacts.lastName, ' ', contacts.firstName) ILIKE :query
            )`, { query: `%${query}%` })
        }

        const [contacts, total] = await queryBuilder.getManyAndCount();
        return { contacts, total };
    }

    async findOne(id: number) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const contact = await this.contactRepository.findOne({
            where: {
                id,
                organizationId: currentUser.organizationId
            },
            relations: ['owner'],
        });
        if (!contact) throw new NotFoundException('Contact not found.');
        return contact;
    }

    async findById(id: number): Promise<Contact> {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const contact = await this.contactRepository.findOne({
            where: { id, organizationId: currentUser.organizationId }
        });
        if (!contact) throw new NotFoundException('Contact not found.');
        return contact;
    }

    async update(id: number, updateContactParams: UpdateContactDto) {
        const contact = await this.findById(id);
        if (updateContactParams.email && updateContactParams.email !== contact.email) {
            const existing = await this.contactRepository.findOne({
                where: {
                    email: updateContactParams.email,
                    organizationId: contact.organizationId
                }
            });
            if (existing && existing.id !== id) throw new ConflictException('Email already exists.');
        }
        Object.assign(contact, updateContactParams);
        await this.contactRepository.save(contact);
        return { message: "Contact has been updated successfully." }
    }

    async isValidIds(ids: number[]): Promise<boolean> {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const count = await this.contactRepository.count({
            where: {
                id: In(ids),
                organizationId: currentUser.organizationId,
            }
        });
        return count === ids.length;
    }

    async findByIds(ids: number[]): Promise<Contact[]> {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const contacts = await this.contactRepository.findBy({
            id: In(ids),
            organizationId: currentUser.organizationId 
        });
        return contacts;   
    }

    async processEngagement(id: number, source: string, campaign: string, actionType: string) {
        const contact = await this.findById(id);
        
        // Attribution Logic
        if (source) contact.latestSource = source;
        if (campaign) contact.latestTouchCampaign = campaign;
        
        if (!contact.originalSource && source) {
            contact.originalSource = source;
            contact.firstTouchCampaign = campaign;
        }

        // Activity Rollups
        const marketingActions = ['Marketing Touch', 'Email', 'Webinar', 'LinkedIn'];
        if (marketingActions.includes(actionType)) {
            contact.lastMarketingActivityDate = new Date();
            contact.lastMarketingActivityType = actionType;
            contact.marketingTouchCount = (contact.marketingTouchCount || 0) + 1;
        }

        const salesActions = ['Meeting', 'Call'];
        if (salesActions.includes(actionType)) {
            contact.lastSalesActivityDate = new Date();
        }

        await this.contactRepository.save(contact);
        return contact;
    }
}