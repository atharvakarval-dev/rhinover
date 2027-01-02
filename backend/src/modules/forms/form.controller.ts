import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Ip,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FormService } from './form.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  CreateFormDto,
  ListFormsQueryDto,
  SubmitFormDto,
  UpdateFormDto,
} from './dto/form.dto';

@Controller('forms')
export class FormController {
  constructor(private readonly formService: FormService) {}

  // Public hosted form endpoints (no JWT required)
  @Get('public/:slug')
  async getPublicForm(@Param('slug') slug: string) {
    return this.formService.getPublicForm(slug);
  }

  @Post('public/:slug/submit')
  async submitPublicForm(
    @Param('slug') slug: string,
    @Body() dto: SubmitFormDto,
    @Ip() ip: string,
    @Headers('user-agent') userAgent?: string,
  ) {
    return this.formService.submitPublicForm(slug, dto, ip, userAgent);
  }

  // Authenticated CRM Form management endpoints
  @UseGuards(JwtAuthGuard)
  @Get()
  async list(@Query() query: ListFormsQueryDto) {
    return this.formService.list(query);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOne(@Param('id', ParseIntPipe) id: number) {
    return this.formService.getOne(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() dto: CreateFormDto) {
    return this.formService.create(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateFormDto,
  ) {
    return this.formService.update(id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.formService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/submissions')
  async getSubmissions(
    @Param('id', ParseIntPipe) id: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.formService.getSubmissions(id, page, limit);
  }
}
