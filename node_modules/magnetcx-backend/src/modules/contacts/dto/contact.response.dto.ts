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

export class ContactResponseDto {
    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    email: string;

    @Expose()
    contactNumber: string;

    @Expose()
    jobTitle: string;

    @Expose()
    department: string;

    // Lead management
    @Expose()
    contactStatus: string;

    @Expose()
    nurtureReason: string;

    @Expose()
    @Type(() => Date)
    reEngagementDate: Date;

    @Expose()
    disqualificationReason: string;

    @Expose()
    disqualificationNotes: string;

    // Attribution
    @Expose()
    originalSource: string;

    @Expose()
    originalSourceDetail: string;

    @Expose()
    latestSource: string;

    @Expose()
    latestSourceDetail: string;

    @Expose()
    firstTouchCampaign: string;

    @Expose()
    latestTouchCampaign: string;

    // Activity rollups
    @Expose()
    @Type(() => Date)
    lastMarketingActivityDate: Date;

    @Expose()
    lastMarketingActivityType: string;

    @Expose()
    @Type(() => Number)
    marketingTouchCount: number;

    @Expose()
    @Type(() => Date)
    lastSalesActivityDate: Date;

    @Expose()
    @Type(() => Date)
    nextActivityDate: Date;

    @Expose()
    companyId: number;

    @Expose()
    companyName: string;

    @Expose()
    company: string;

    @Expose()
    city: string;

    @Expose()
    state: string;

    @Expose()
    country: string;

    @Expose()
    @Type(() => OwnerDto)
    owner?: OwnerDto;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}