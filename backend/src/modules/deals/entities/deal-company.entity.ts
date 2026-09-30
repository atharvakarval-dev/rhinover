import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Deal } from './deal.entity';
import { Company } from 'src/modules/companies/entities/company.entity';

@Entity('deals_companies')
@Unique('uq_deals_companies_deal_id_company_id', ['dealId', 'companyId'])
@Index('idx_deals_companies_deal_id_company_id', ['dealId', 'companyId'])
export class DealCompany extends BaseEntity { 
    @Column({ name: 'deal_id' })
    dealId: number;

    @Column({ name: 'company_id' })
    companyId: number;

    @Column({ name: 'is_primary', default: false})
    isPrimary: boolean;

    @ManyToOne(() => Deal, deal => deal.dealCompanies, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'deal_id' })
    deal: Deal;

    @ManyToOne(() => Company, company => company.dealCompanies, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'company_id' })
    company: Company;
}
