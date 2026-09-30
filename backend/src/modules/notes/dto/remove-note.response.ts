import { Expose } from "class-transformer";

export class RemoveNoteResponseDto {
    @Expose()
    message: string;
}