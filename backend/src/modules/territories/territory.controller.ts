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
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TerritoryService } from './territory.service';
import { CreateTerritoryDto } from './dto/create-territory.dto';
import { UpdateTerritoryDto } from './dto/update-territory.dto';
import { CreateSalesTeamDto } from './dto/create-sales-team.dto';
import { UpdateSalesTeamDto } from './dto/update-sales-team.dto';
import { SimulateRouteDto } from './dto/simulate-route.dto';

@Controller('territories')
@UseGuards(JwtAuthGuard)
export class TerritoryController {
  constructor(private readonly territoryService: TerritoryService) {}

  // ==================== TERRITORIES ====================

  @Post()
  create(@Body() dto: CreateTerritoryDto) {
    return this.territoryService.create(dto);
  }

  @Get()
  findAll(@Query('includeInactive') includeInactive?: string) {
    return this.territoryService.findAll(includeInactive === 'true');
  }

  @Post('simulate-route')
  simulateRoute(@Body() dto: SimulateRouteDto) {
    return this.territoryService.simulateRoute(dto);
  }

  @Get('sales-teams/tree')
  getSalesHierarchyTree() {
    return this.territoryService.getSalesHierarchyTree();
  }

  @Get('sales-teams')
  findAllSalesTeams() {
    return this.territoryService.findAllSalesTeams();
  }

  @Post('sales-teams')
  createSalesTeam(@Body() dto: CreateSalesTeamDto) {
    return this.territoryService.createSalesTeam(dto);
  }

  @Patch('sales-teams/:id')
  updateSalesTeam(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSalesTeamDto,
  ) {
    return this.territoryService.updateSalesTeam(id, dto);
  }

  @Delete('sales-teams/:id')
  removeSalesTeam(@Param('id', ParseIntPipe) id: number) {
    return this.territoryService.removeSalesTeam(id);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.territoryService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTerritoryDto,
  ) {
    return this.territoryService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.territoryService.remove(id);
  }
}
