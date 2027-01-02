import { Expose, Type } from 'class-transformer';

class OwnerDto {
  @Expose()
  id: number;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;
}

class CompanyDto {
  @Expose()
  id: number;

  @Expose()
  name: string;
}

class ContactDto {
  @Expose()
  id: number;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  email: string;
}

class DealDto {
  @Expose()
  closedLostReason?: string;

  @Expose()
  probability?: number;
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  currency: string;

  @Expose()
  amount: number;

  @Expose()
  priority: string;

  @Expose()
  closeDate: Date;

  @Expose()
  @Type(() => OwnerDto)
  owner?: OwnerDto;

  @Expose()
  @Type(() => CompanyDto)
  companies: CompanyDto[];

  @Expose()
  @Type(() => ContactDto)
  contacts: ContactDto[];

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  slaPolicyId?: number;

  @Expose()
  slaStatus?: string;

  @Expose()
  slaDueAt?: Date;

  @Expose()
  firstResponseAt?: Date;

  @Expose()
  source?: string;

  @Expose()
  stageEnteredAt?: Date;

  @Expose()
  stageDwellDueAt?: Date;

  @Expose()
  stageDwellStatus?: string;

  @Expose()
  stageDwellBreachedAt?: Date;
}

export class KanbanDealResponseDto {
  @Expose()
  @Type(() => DealDto)
  deals: DealDto[];

  @Expose()
  total: number;
}
