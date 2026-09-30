import { OmitType, PartialType } from "@nestjs/mapped-types";
import { BaseTaskDto } from "./base-task.dto";
import { Status } from "../enums/status.enum";
import { IsEnum, IsOptional } from "class-validator";

export class PatchTaskDto extends PartialType(
    OmitType(BaseTaskDto, ['associations'] as const)
) {
    @IsEnum(Status)
    @IsOptional()
    status?: Status;
}