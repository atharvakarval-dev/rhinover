import { Expose } from 'class-transformer';

export class EmailAccountResponseDto {
  @Expose()
  id: number;

  @Expose()
  email: string;

  @Expose()
  name: string;

  @Expose()
  provider: string;

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
