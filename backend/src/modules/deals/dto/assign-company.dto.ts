import { IsArray, IsInt, ArrayMinSize, ArrayMaxSize } from 'class-validator';

export class AssignCompanyDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsInt({ each: true })
  companyIds: number[];
}
