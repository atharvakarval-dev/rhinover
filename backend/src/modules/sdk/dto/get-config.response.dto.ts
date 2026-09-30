import { Expose, Type } from 'class-transformer';

class FlowItemDto {
    @Expose()
    key: string;

    @Expose()
    label: string;

    @Expose()
    type: string;

    @Expose()
    required: boolean;
}

export class GetConfigResponseDto {
    @Expose()
    @Type(() => FlowItemDto)
    flow: FlowItemDto[];
}
