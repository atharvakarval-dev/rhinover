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
  id: number;

  @Expose()
  name: string;

    @Type(() => PipelineDto)
  pipeline: PipelineDto;

    @Type(() => StageDto)
  stage: StageDto;

    @Type(() => OwnerDto)
  owner?: OwnerDto;

  @Expose()
  currency: string;

    @Type(() => Number)
  amount: number;

    @Type(() => Date)
  closeDate: Date;

  @Expose()
  type: string;

  @Expose()
  priority: string;

  // Next Steps
  @Expose()
  nextStep: string;

    @Type(() => Date)
  nextStepDate: Date;

  // Qualification
            @Expose()

  // Technical / Contract
        @Type(() => Date)

    @Type(() => Date)

  @Expose()
  closedLostReason: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;

    @Type(() => CompanyDto)
  companies?: CompanyDto[];

    @Type(() => ContactDto)
  contacts?: ContactDto[];
}
