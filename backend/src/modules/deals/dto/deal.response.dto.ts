import { Expose, Type } from 'class-transformer';

class OwnerDto {
  @Expose()
  id: number;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  email: string;

  @Expose()
  countryCode: string;

  @Expose()
  mobileNumber: string;
}

class CompanyDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  isPrimary: boolean;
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

  @Expose()
  jobTitle: string;

  @Expose()
  isPrimary: boolean;

  @Expose()
  buyingRole: string;
}

class PipelineDto {
  @Expose()
  id: number;

  @Expose()
  name: string;
}

class StageDto {
  @Expose()
  id: number;

  @Expose()
  name: string;
}

export class DealResponseDto {
  @Expose()
  items: import('../entities/deal-item.entity').DealItem[];

  @Expose()
  closedLostNotes: string;

  @Expose()
  expectedDealValue: number;

  @Expose()
  deletedAt: Date | null;

  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  @Type(() => PipelineDto)
  pipeline: PipelineDto;

  @Expose()
  @Type(() => StageDto)
  stage: StageDto;

  @Expose()
  stageId: number;

  @Expose()
  pipelineId: number;

  @Expose()
  probability: number;

  @Expose()
  @Type(() => OwnerDto)
  owner?: OwnerDto;

  @Expose()
  currency: string;

  @Expose()
  @Type(() => Number)
  amount: number;

  @Expose()
  @Type(() => Date)
  closeDate: Date;

  @Expose()
  type: string;

  @Expose()
  priority: string;

  // Next Steps
  @Expose()
  nextStep: string;

  @Expose()
  @Type(() => Date)
  nextStepDate: Date;

  // Qualification

  // Technical / Contract

  @Expose()
  closedLostReason: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

  @Expose()
  @Type(() => CompanyDto)
  companies?: CompanyDto[];

  @Expose()
  @Type(() => ContactDto)
  contacts?: ContactDto[];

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
