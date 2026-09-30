import { IsString, IsOptional, IsNotEmpty, IsInt, IsPositive } from 'class-validator';

export class BaseFileDto {
    @IsString()
    @IsNotEmpty()
    uuidName: string;

    @IsString()
    @IsNotEmpty()
    originalName: string;

    @IsOptional()
    @IsString()
    context?: string;

    @IsInt()
    @IsPositive()
    size: number;

    @IsString()
    @IsNotEmpty()
    contentType: string;
}

