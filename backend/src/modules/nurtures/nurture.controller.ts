import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { NurtureService } from './nurture.service';
import { CreateNurtureDto } from './dto/create-nurture.dto';
import { UpdateNurtureDto } from './dto/update-nurture.dto';
import { ClsService } from 'nestjs-cls';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Auth } from '../../common/enums/auth.enum';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('nurture')
@UseGuards(JwtAuthGuard)
export class NurtureController {
  constructor(
    private readonly nurtureService: NurtureService,
    private readonly cls: ClsService,
  ) {}

  @Post()
  create(@Body() createNurtureDto: CreateNurtureDto) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.create(
      user.organizationId,
      user.id,
      createNurtureDto,
    );
  }

  @Get()
  findAll(@Query() query: any) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.findAll(user.organizationId, query);
  }

  @Get('due')
  findDue(@Query() query: any) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.findAll(user.organizationId, {
      ...query,
      view: 'due',
    });
  }

  @Get('upcoming')
  findUpcoming(@Query() query: any) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.findAll(user.organizationId, {
      ...query,
      view: 'upcoming',
    });
  }

  @Get('snoozed')
  findSnoozed(@Query() query: any) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.findAll(user.organizationId, {
      ...query,
      view: 'snoozed',
    });
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.findOne(user.organizationId, id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateNurtureDto: UpdateNurtureDto,
  ) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.update(
      user.organizationId,
      id,
      updateNurtureDto,
    );
  }

  @Post(':id/snooze')
  snooze(@Param('id', ParseIntPipe) id: number, @Body('until') until: string) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.snooze(
      user.organizationId,
      id,
      user.id,
      new Date(until),
    );
  }

  @Post(':id/complete')
  complete(@Param('id', ParseIntPipe) id: number) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.complete(user.organizationId, id, user.id);
  }

  @Post(':id/exit')
  exit(@Param('id', ParseIntPipe) id: number, @Body('reason') reason: string) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.exit(user.organizationId, id, user.id, reason);
  }

  @Post(':id/assign')
  assign(
    @Param('id', ParseIntPipe) id: number,
    @Body('ownerId', ParseIntPipe) ownerId: number,
  ) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.nurtureService.assign(
      user.organizationId,
      id,
      user.id,
      ownerId,
    );
  }
}
