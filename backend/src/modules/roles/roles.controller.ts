import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesService, SaveRoleDto } from './roles.service';

@Controller('roles')
@UseGuards(JwtAuthGuard)
export class RolesController {
  constructor(private readonly roles: RolesService) {}
  @Get('access') access() { return this.roles.getAccess(); }
  @Get() list() { return this.roles.list(); }
  @Post() create(@Body() dto: SaveRoleDto) { return this.roles.save(dto); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: SaveRoleDto) { return this.roles.save(dto, id); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) { return this.roles.remove(id); }
}
