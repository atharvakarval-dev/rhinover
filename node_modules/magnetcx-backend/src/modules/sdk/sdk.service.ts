import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { randomBytes } from 'crypto';

import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { DealContact } from '../deals/entities/deal-contact.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { SdkApiKey } from './entities/sdk-api-key.entity';
import { SubmitDealDto } from './dto/sdk-deal.dto';
import { Auth } from '../../common/enums/auth.enum';

const DEFAULT_FLOW = [
    { key: 'firstName', label: 'What is your name?', type: 'text', required: true },
    { key: 'email', label: 'What is your email?', type: 'email', required: true },
    { key: 'phone', label: 'What is your phone number?', type: 'tel', required: false },
    { key: 'requirement', label: 'How can we help you?', type: 'textarea', required: false },
];

function parseName(fullName: string) {
    const [firstName, ...rest] = fullName.trim().split(/\s+/);
    return { firstName, lastName: rest.length ? rest.at(-1) : undefined };
}

@Injectable()
export class SdkService {
    constructor(
        @InjectRepository(Pipeline)
        private readonly pipelineRepository: Repository<Pipeline>,
        @InjectRepository(OrganizationUser)
        private readonly organizationUserRepository: Repository<OrganizationUser>,
        @InjectRepository(SdkApiKey)
        private readonly sdkApiKeyRepository: Repository<SdkApiKey>,
        private readonly dataSource: DataSource,
        private readonly cls: ClsService,
    ) { }

    async generateApiKey(pipelineId?: number) {
        const { id: userId, organizationId } = this.cls.get(Auth.CURRENT_USER);
        const apiKey = `msk_${userId}_${organizationId}_${randomBytes(16).toString('hex')}`;
        const record = this.sdkApiKeyRepository.create({ apiKey, organizationId, pipelineId });
        await this.sdkApiKeyRepository.save(record);
        return { apiKey };
    }

    async getConfig() {
        return { flow: DEFAULT_FLOW };
    }

    async submitDeal(submitDealParams: SubmitDealDto) {     
        const { organizationId, pipelineId } = this.cls.get(Auth.SDK_TENANT);
        const pipeline = await this.pipelineRepository.findOne({
            where: pipelineId ? { id: pipelineId, organizationId } : { organizationId },
            relations: ['stages'],
            order: { createdAt: 'ASC' },
        });
        if (!pipeline) throw new NotFoundException('No pipeline found for this organization.');
        pipeline.stages = (pipeline.stages ?? []).sort(
            (currentStage, nextStage) => currentStage.sequenceNo - nextStage.sequenceNo
        );
        const firstStage = pipeline.stages?.[0];

        await this.dataSource.transaction(async (manager) => {
            let contact = await manager.findOne(Contact, {
                where: { email: submitDealParams.email, organizationId },
            });

            if (!contact) {
                const orgUser = await this.organizationUserRepository.findOne({
                    where: { organizationId },
                    order: { createdAt: 'ASC' },
                });
                if (!orgUser) throw new NotFoundException('No user found for this organization.');

                const { firstName, lastName } = parseName(submitDealParams.firstName);
                contact = manager.create(Contact, {
                    firstName,
                    lastName,
                    email: submitDealParams.email,
                    contactNumber: submitDealParams.phone,
                    organizationId,
                    ownerId: orgUser.userId,
                });
                await manager.save(contact);
            }

            const deal = manager.create(Deal, {
                name: `${submitDealParams.firstName} — ${(submitDealParams.requirement || '').slice(0, 60)}`,
                organizationId,
                pipelineId: pipeline.id,
                stageId: firstStage.id,
            });
            await manager.save(deal);

            await manager.save(manager.create(DealContact, { dealId: deal.id, contactId: contact.id }));
        });

        return { message: 'Deal has been submitted successfully.' };
    }
}
