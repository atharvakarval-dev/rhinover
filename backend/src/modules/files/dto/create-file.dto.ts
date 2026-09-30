import { IsEnum, IsInt, IsNotEmpty, IsPositive, ValidateNested } from "class-validator";
import { TrackableType } from "../enums/trackable-type.enum";
import { Type } from "class-transformer";
import { BaseFileDto } from "./base-file.dto";

export class CreateFileDto {
    @IsInt()
    @IsPositive()
    trackableId: number;

    @IsEnum(TrackableType)
    @IsNotEmpty()
    trackableType: TrackableType;

    @ValidateNested()
    @Type(() => BaseFileDto)
    file: BaseFileDto;
}