import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { SdkApiKey } from '../entities/sdk-api-key.entity';

@Injectable()
export class SdkApiKeyStrategy {
    constructor(
        @InjectRepository(SdkApiKey)
        private readonly sdkApiKeyRepository: Repository<SdkApiKey>,
    ) { }

    async validate(apiKey: string) {
        if (!apiKey) throw new UnauthorizedException('API key is required.');

        const record = await this.sdkApiKeyRepository.findOne({
            where: { apiKey, isActive: true },
        });
        if (!record) throw new UnauthorizedException('Invalid API key.');

        return { organizationId: record.organizationId, pipelineId: record.pipelineId };
    }
}
