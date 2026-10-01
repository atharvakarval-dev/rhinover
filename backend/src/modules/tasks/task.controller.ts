import {
  Body,
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  Get,
  Patch,
  Post,
  Query,
  Put,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { CreateTaskResponseDto } from './dto/create-task.response.dto';
import { RemoveTaskResponseDto } from './dto/remove-task.response.dto';
import { ListTaskDto } from './dto/list-task.dto';
import { ListTaskResponseDto } from './dto/list-task.response.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { UpdateTaskResponseDto } from './dto/update-task.response.dto';
import { PatchTaskDto } from './dto/patch-task.dto';
import { PatchTaskResponseDto } from './dto/patch-task.response.dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  async create(@Body() body: CreateTaskDto) {
    const createResponse = await this.taskService.create(body);
    return plainToInstance(CreateTaskResponseDto, createResponse);
  }

  @Get()
  async findAll(@Query() params: ListTaskDto) {
    const listResponse = await this.taskService.findAll(params);
    return plainToInstance(ListTaskResponseDto, listResponse);
  }

  @Get('my')
  async findMine(@Query() params: ListTaskDto) {
    const listResponse = await this.taskService.findMine(params);
    return plainToInstance(ListTaskResponseDto, listResponse);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const task = await this.taskService.findOne(id);
    return plainToInstance(ListTaskResponseDto, { tasks: [task], total: 1 })
      .tasks[0];
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateTaskDto,
  ) {
    const updateResponse = await this.taskService.update(id, body);
    return plainToInstance(UpdateTaskResponseDto, updateResponse);
  }

  @Patch(':id')
  async patch(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: PatchTaskDto,
  ) {
    const patchResponse = await this.taskService.patch(id, body);
    return plainToInstance(PatchTaskResponseDto, patchResponse);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const removeResponse = await this.taskService.remove(id);
    return plainToInstance(RemoveTaskResponseDto, removeResponse);
  }
}
