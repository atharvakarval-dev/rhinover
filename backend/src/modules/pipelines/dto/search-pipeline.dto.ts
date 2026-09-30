import { IsString } from 'class-validator';

export class SearchPipelineDto {
    @IsString()
    query: string;
}
