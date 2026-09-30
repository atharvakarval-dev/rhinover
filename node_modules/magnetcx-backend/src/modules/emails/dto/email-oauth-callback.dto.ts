import { IsNotEmpty, IsString, IsOptional } from "class-validator";

export class EmailOAuthCallbackDto {
    @IsString()
    @IsNotEmpty()
    code: string;

    @IsString()
    @IsNotEmpty()
    state: string;

    @IsOptional()
    @IsString()
    scope?: string;

    @IsOptional()
    @IsString()
    authuser?: string;

    @IsOptional()
    @IsString()
    prompt?: string;

    @IsOptional()
    @IsString()
    iss?: string;

    @IsOptional()
    @IsString()
    session_state?: string;

    @IsOptional()
    @IsString()
    hd?: string;
}