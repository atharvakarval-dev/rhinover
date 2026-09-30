import { Expose } from "class-transformer";

export class PatchNoteResponseDto {
    @Expose()
    message: string
}