import { Expose } from "class-transformer";

export class CreateAssociationResponseDto {

    @Expose()
    id: number;

    @Expose()
    message: string;
}