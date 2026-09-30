export class StaleDealsResponseDto {
    deals: Array<{
        id: number;
        name: string;
        amount: number | null;
        currency: string | null;
        stageName: string | null;
        ownerName: string | null;
        updatedAt: Date;
    }>;
}
