import { Expose } from 'class-transformer';

export class UploadUrlResponseDto {
    @Expose()
    uploadUrl: string;

    @Expose()
    uuidName: string;
}
