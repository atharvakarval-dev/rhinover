import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Deal } from './deal.entity';
import { Contact } from 'src/modules/contacts/entities/contact.entity';

@Entity('deals_contacts')
@Unique('uq_deals_contacts_deal_id_contact_id', ['dealId', 'contactId'])
@Index('idx_deals_contacts_deal_id_contact_id', ['dealId', 'contactId'])
export class DealContact extends BaseEntity {
    @Column({ name: 'deal_id' })
    dealId: number;

    @Column({ name: 'contact_id' })
    contactId: number;
    
    @Column({ name: 'is_primary', default: false})
    isPrimary: boolean;

    @Column({ name: 'buying_role', nullable: true })
    buyingRole: string;

    @ManyToOne(() => Deal, deal => deal.dealContacts, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'deal_id' })
    deal: Deal;

    @ManyToOne(() => Contact, contact => contact.dealContacts, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'contact_id' })
     contact: Contact;
}
