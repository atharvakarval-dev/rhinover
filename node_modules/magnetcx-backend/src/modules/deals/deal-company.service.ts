import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { DealCompany } from './entities/deal-company.entity';
import { Company } from '../companies/entities/company.entity';
import { DealService } from './deal.service';
import { Auth } from '../../common/enums/auth.enum';

@Injectable()
export class DealCompanyService {
    constructor(
        @InjectRepository(DealCompany)
        private readonly dealCompanyRepository: Repository<DealCompany>,
        @InjectRepository(Company)
        private readonly companyRepository: Repository<Company>,
        private readonly dealService: DealService,
        private readonly cls: ClsService,
    ) { }
    
    async assignCompanies(dealId: number, companyIds: number[]) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        await this.dealService.findById(dealId);

        const companies = await this.companyRepository.find({
            where: {
                id: In(companyIds),
                organizationId: currentUser.organizationId
            },
            select: ['id']
        });
        companyIds = companies.map(company => company.id);
        if (companyIds.length === 0) throw new BadRequestException('Unable to assign companies to the deal.');

        const existingCompanies = await this.dealCompanyRepository.find({
            where: {
                dealId,
                companyId: In(companyIds)
            },
            select: ['companyId']
        });
        const existingCompanyIds = existingCompanies.map(dealCompany => dealCompany.companyId);

        const assignableCompanyIds = companyIds.filter(id => !existingCompanyIds.includes(id));
        if (assignableCompanyIds.length === 0) return { message: "The selected companies are already linked to this deal." };

        const assignableCompanies = assignableCompanyIds.map(companyId => ({ dealId, companyId }));
        await this.dealCompanyRepository.save(assignableCompanies);
        return { message: "Company(ies) assigned successfully." };
    }

    async removeCompany(dealId: number, companyId: number) {
        await this.dealService.findById(dealId);
        const result = await this.dealCompanyRepository.delete({ dealId, companyId });
        if (result.affected === 0) throw new NotFoundException('Unable to remove company from the deal.');
        return { message: 'Company removed successfully.' }
    }
}
