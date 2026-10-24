import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { RateSource } from '../enums/rate-source.enum';

@Entity('exchange_rates')
@Index('idx_exchange_rates_base_quote_source', ['baseCurrency', 'quoteCurrency', 'source'], {
  unique: true,
})
@Index('idx_exchange_rates_base_quote', ['baseCurrency', 'quoteCurrency'])
export class ExchangeRate extends BaseEntity {
  @Column({ name: 'base_currency', type: 'varchar', length: 3 })
  baseCurrency: string;

  @Column({ name: 'quote_currency', type: 'varchar', length: 3 })
  quoteCurrency: string;

  @Column({ type: 'decimal', precision: 20, scale: 10 })
  rate: number;

  @Column({ name: 'as_of', type: 'timestamp' })
  asOf: Date;

  @Column({
    type: 'enum',
    enum: RateSource,
    default: RateSource.FETCHED,
  })
  source: RateSource;

  @Column({ type: 'varchar', length: 100, nullable: true })
  provider: string | null;
}
