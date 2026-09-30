import { IsString, IsNotEmpty } from 'class-validator';

export class UploadedFileDto {
    @IsString()
    @IsNotEmpty()
    originalname: string;

    @IsString()
    @IsNotEmpty()
    mimetype: string;

    @IsNotEmpty()
    buffer: Buffer;
}
