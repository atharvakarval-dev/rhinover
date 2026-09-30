import { IsArray, IsInt, ArrayMinSize, ArrayMaxSize } from 'class-validator';

export class AssignContactDto {
    @IsArray()
    @ArrayMinSize(1)
    @ArrayMaxSize(100)
    @IsInt({ each: true })
    contactIds: number[];
}
