import { Controller, Get, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { DashboardStatsResponseDto } from './dto/dashboard-stats.response.dto';
import { NurtureContactsResponseDto } from './dto/nurture-contacts.response.dto';
import { StaleDealsResponseDto } from './dto/stale-deals.response.dto';

@Controller('dashboard')
@UseGuards(JwtAuthGuard)
export class DashboardController {
    constructor(private readonly dashboardService: DashboardService) {}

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
    async getStaleDeals() {
        const deals = await this.dashboardService.getStaleDeals();
        return plainToInstance(StaleDealsResponseDto, { deals });
    }
}
