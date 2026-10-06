import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardAnalyticsService } from './dashboard-analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { DashboardStatsResponseDto } from './dto/dashboard-stats.response.dto';
import { NurtureContactsResponseDto } from './dto/nurture-contacts.response.dto';
import { StaleDealsResponseDto } from './dto/stale-deals.response.dto';
import { DashboardAnalyticsQueryDto } from './dto/dashboard-analytics.query.dto';
import { DashboardKpiResponseDto } from './dto/dashboard-kpi.response.dto';
import { DashboardFunnelResponseDto } from './dto/dashboard-funnel.response.dto';
import { DashboardTrendsResponseDto } from './dto/dashboard-trends.response.dto';
import { DashboardInsightsResponseDto } from './dto/dashboard-insights.response.dto';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly analyticsService: DashboardAnalyticsService,
  ) {}

  @Get('stats')
  async getStats() {
    const stats = await this.dashboardService.getStats();
    return plainToInstance(DashboardStatsResponseDto, stats);
  }

  @Get('nurture-contacts')
  async getNurtureContacts() {
    const contacts = await this.dashboardService.getNurtureContacts();
    return plainToInstance(NurtureContactsResponseDto, { contacts });
  }

  @Get('stale-deals')
  async getStaleDeals(@Query() query: DashboardAnalyticsQueryDto) {
    const deals = await this.dashboardService.getStaleDeals(query);
    return plainToInstance(StaleDealsResponseDto, { deals });
  }

  @Get('analytics/kpis')
  async getKpis(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getKpis(query);
    return plainToInstance(DashboardKpiResponseDto, data);
  }

  @Get('analytics/funnel')
  async getFunnel(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getFunnel(query);
    return plainToInstance(DashboardFunnelResponseDto, data);
  }

  @Get('analytics/trends')
  async getTrends(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getTrends(query);
    return plainToInstance(DashboardTrendsResponseDto, data);
  }

  @Get('analytics/insights')
  async getInsights(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getInsights(query);
    return plainToInstance(DashboardInsightsResponseDto, data);
  }
}
