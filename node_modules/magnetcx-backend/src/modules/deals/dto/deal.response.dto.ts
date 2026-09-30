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

    @Expose()
    @Type(() => PipelineDto)
    pipeline: PipelineDto;

    @Expose()
    @Type(() => StageDto)
    stage: StageDto;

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
    @Expose()
    primaryUseCase: string;

    @Expose()
    painDesiredOutcome: string;

    @Expose()
    urgency: string;

    @Expose()
    decisionMakerAccess: boolean;

    @Expose()
    budgetStrategicValue: string;

    @Expose()
    partnershipCapacity: string;

    // Technical / Contract
    @Expose()
    technicalRequirements: string;

    @Expose()
    engagementType: string;

    @Expose()
    @Type(() => Date)
    proposalDate: Date;

    @Expose()
    @Type(() => Date)
    contractDate: Date;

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
}