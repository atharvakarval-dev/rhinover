import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AssignRoleMemberDto, RolesService, SaveRoleDto } from './roles.service';

@Controller('roles')
@UseGuards(JwtAuthGuard)
export class RolesController {
  constructor(private readonly roles: RolesService) {}

  @Get('access')
  access() {
    return this.roles.getAccess();
  }

  @Get()
  list() {
    return this.roles.list();
  }

  @Get(':id/members')
  members(@Param('id', ParseIntPipe) id: number) {
    return this.roles.getMembers(id);
  }

  @Post('members/:memberId/assign')
  assignMember(
    @Param('memberId', ParseIntPipe) memberId: number,
    @Body() dto: AssignRoleMemberDto,
  ) {
    return this.roles.assignMember(memberId, dto);
  }

  @Post()
  create(@Body() dto: SaveRoleDto) {
    return this.roles.save(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: SaveRoleDto) {
    return this.roles.save(dto, id);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.roles.remove(id);
  }
}
