import { IsString, IsNumber, IsOptional, IsDateString, IsNotEmpty, IsArray, IsInt, IsBoolean } from 'class-validator';

export class CreateDealDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsInt()
    @IsNotEmpty()
    pipelineId: number;

    @IsInt()
    @IsNotEmpty()
    stageId: number;

    @IsInt()
    @IsOptional()
    ownerId?: number;

    @IsString()
    @IsOptional()
    currency?: string;

    @IsNumber()
    @IsOptional()
    amount?: number;

    @IsDateString()
    @IsOptional()
    closeDate?: Date;

    @IsString()
    @IsOptional()
    type?: string;

    @IsString()
    @IsOptional()
    priority?: string;

    // Next Steps
    @IsString()
    @IsOptional()
    nextStep?: string;

    @IsDateString()
    @IsOptional()
    nextStepDate?: Date;

    // Qualification
    @IsString()
    @IsOptional()
    primaryUseCase?: string;

    @IsString()
    @IsOptional()
    painDesiredOutcome?: string;

    @IsString()
    @IsOptional()
    urgency?: string;

    @IsBoolean()
    @IsOptional()
    decisionMakerAccess?: boolean;

    @IsString()
    @IsOptional()
    budgetStrategicValue?: string;

    @IsString()
    @IsOptional()
    partnershipCapacity?: string;

    // Technical / Contract
    @IsString()
    @IsOptional()
    technicalRequirements?: string;

    @IsString()
    @IsOptional()
    engagementType?: string;

    @IsDateString()
    @IsOptional()
    proposalDate?: Date;

    @IsDateString()
    @IsOptional()
    contractDate?: Date;

    @IsString()
    @IsOptional()
    closedLostReason?: string;

    @IsArray()
    @IsInt({ each: true })
    @IsOptional()
    companyIds?: number[];

    @IsArray()
    @IsInt({ each: true })
    @IsOptional()
    contactIds?: number[];
}