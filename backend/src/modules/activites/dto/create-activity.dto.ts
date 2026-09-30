import { IsEnum, IsInt, IsNotEmpty, IsObject, IsOptional, IsPositive, IsString } from "class-validator";
import { TrackableType } from "../enums/trackable-type.enum";
import { ActionType } from "../enums/action-type.enum";
import { RecipientType } from "../enums/recipient-type.enum";

export class CreateActivityDto {
    @IsInt()
    @IsPositive()
    @IsNotEmpty()
    organizationId: number;

    @IsInt()
    @IsPositive()
    @IsNotEmpty()
    trackableId: number;

    @IsEnum(TrackableType)
    @IsNotEmpty()
    trackableType: TrackableType;

    @IsEnum(ActionType)
    @IsNotEmpty()
    action: ActionType;

    @IsObject()
    @IsNotEmpty()
    parameters: Record<string, any>;

    @IsInt()
    @IsPositive()
    @IsNotEmpty()
    ownerId: number;

    @IsInt()
    @IsPositive()
    @IsOptional()
    recipientId?: number;

    @IsEnum(RecipientType)
    @IsOptional()
    recipientType?: RecipientType;

    /** Attribution for CRM rollups (e.g. 'Calendly', 'LinkedIn'). */
    @IsString()
    @IsOptional()
    source?: string;

    @IsString()
    @IsOptional()
    campaign?: string;
}