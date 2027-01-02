import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardAnalyticsService } from './dashboard-analytics.service';
import { GoalsService } from './goals.service';
import { CreateGoalDto, ListGoalsQueryDto, UpdateGoalDto } from './dto/goal.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { DashboardStatsResponseDto } from './dto/dashboard-stats.response.dto';
import { NurtureContactsResponseDto } from './dto/nurture-contacts.response.dto';
import { StaleDealsResponseDto } from './dto/stale-deals.response.dto';
import { DashboardAnalyticsQueryDto } from './dto/dashboard-analytics.query.dto';
import { DashboardKpiResponseDto } from './dto/dashboard-kpi.response.dto';
import { DashboardFunnelResponseDto } from './dto/dashboard-funnel.response.dto';
import { DashboardForecastResponseDto } from './dto/dashboard-forecast.response.dto';
import { DashboardTrendsResponseDto } from './dto/dashboard-trends.response.dto';
import { DashboardVelocityResponseDto } from './dto/dashboard-velocity.response.dto';
import { DashboardLostReasonsResponseDto } from './dto/dashboard-lost-reasons.response.dto';
import { DashboardSourcesResponseDto } from './dto/dashboard-sources.response.dto';
import { DashboardTerritoriesResponseDto } from './dto/dashboard-territories.response.dto';
import { DashboardInsightsResponseDto } from './dto/dashboard-insights.response.dto';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
  constructor(
    private readonly dashboardService: DashboardService,
    private readonly analyticsService: DashboardAnalyticsService,
    private readonly goalsService: GoalsService,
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

  @Get('analytics/forecast')
  async getForecast(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getForecast(query);
    return plainToInstance(DashboardForecastResponseDto, data);
  }

  @Get('analytics/trends')
  async getTrends(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getTrends(query);
    return plainToInstance(DashboardTrendsResponseDto, data);
  }

  @Get('analytics/velocity')
  async getVelocity(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getVelocity(query);
    return plainToInstance(DashboardVelocityResponseDto, data);
  }

  @Get('analytics/lost-reasons')
  async getLostReasons(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getLostReasons(query);
    return plainToInstance(DashboardLostReasonsResponseDto, data);
  }

  @Get('analytics/sources')
  async getSources(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getSources(query);
    return plainToInstance(DashboardSourcesResponseDto, data);
  }

  @Get('analytics/territories')
  async getTerritories(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getTerritories(query);
    return plainToInstance(DashboardTerritoriesResponseDto, data);
  }

  @Get('analytics/insights')
  async getInsights(@Query() query: DashboardAnalyticsQueryDto) {
    const data = await this.analyticsService.getInsights(query);
    return plainToInstance(DashboardInsightsResponseDto, data);
  }

  @Get('goals')
  async listGoals(@Query() query: ListGoalsQueryDto) {
    return this.goalsService.list(query);
  }

  @Get('goals/summary')
  async getGoalsSummary(@Query() query: DashboardAnalyticsQueryDto) {
    return this.goalsService.getSummary({
      ownerId: query.ownerId,
      pipelineId: query.pipelineId,
    });
  }

  @Get('goals/:id')
  async getGoal(@Param('id', ParseIntPipe) id: number) {
    return this.goalsService.getOne(id);
  }

  @Post('goals')
  async createGoal(@Body() dto: CreateGoalDto) {
    return this.goalsService.create(dto);
  }

  @Patch('goals/:id')
  async updateGoal(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGoalDto,
  ) {
    return this.goalsService.update(id, dto);
  }

  @Delete('goals/:id')
  async deleteGoal(@Param('id', ParseIntPipe) id: number) {
    return this.goalsService.remove(id);
  }
}
