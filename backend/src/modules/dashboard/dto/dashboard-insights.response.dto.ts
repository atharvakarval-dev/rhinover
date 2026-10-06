import { Expose, Type } from 'class-transformer';

export class LeaderboardUserDto {
  @Expose()
  userId: number;

  @Expose()
  firstName: string;

  @Expose()
  lastName: string;

  @Expose()
  wonDeals: number;

  @Expose()
  wonRevenue: number;

  @Expose()
  tasksCompleted: number;
}

export class TopCompanyDto {
  @Expose()
  companyId: number;

  @Expose()
  companyName: string;

  @Expose()
  openPipelineValue: number;
}

export class NewRecordTrendDto {
  @Expose()
  dateLabel: string;

  @Expose()
  newContacts: number;

  @Expose()
  newCompanies: number;
}

export class DashboardInsightsResponseDto {
  @Expose()
  @Type(() => LeaderboardUserDto)
  leaderboard: LeaderboardUserDto[];

  @Expose()
  @Type(() => TopCompanyDto)
  topCompanies: TopCompanyDto[];

  @Expose()
  @Type(() => NewRecordTrendDto)
  newRecordsTrend: NewRecordTrendDto[];
}
