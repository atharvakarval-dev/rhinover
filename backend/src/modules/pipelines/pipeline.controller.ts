import { Controller, Post, Body, Get, Param, Query, UseGuards, Put, ParseIntPipe, Delete } from '@nestjs/common';
import { PipelineService } from './pipeline.service';
import { CreatePipelineDto } from './dto/create-pipeline.dto';
import { UpdatePipelineDto } from './dto/update-pipeline.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { CreatePipelineResponseDto } from './dto/create-pipeline.response.dto';
import { ListPipelineDto } from './dto/list-pipeline.dto';
import { ListPipelineResponseDto } from './dto/list-pipeline.response.dto';
import { SearchPipelineDto } from './dto/search-pipeline.dto';
import { SearchPipelineResponseDto } from './dto/search-pipeline.response.dto';
import { PipelineResponseDto } from './dto/pipeline.response.dto';
import { UpdatePipelineResponseDto } from './dto/update-pipeline.response.dto';
import { RemovePipelineResponseDto } from './dto/remove-pipeline.response.dto';

@Controller('pipelines')
@UseGuards(JwtAuthGuard)
export class PipelineController {
    constructor(private readonly pipelineService: PipelineService) { }

    @Post()
    async create(@Body() body: CreatePipelineDto) {
        const createResponse = await this.pipelineService.create(body);
        return plainToInstance(CreatePipelineResponseDto, createResponse);
    }

    @Get('search')
    async search(@Query() params: SearchPipelineDto) {
        const pipelines = await this.pipelineService.search(params.query);
        return plainToInstance(SearchPipelineResponseDto, { pipelines });
    }

    @Get()
    async findAll(@Query() params: ListPipelineDto) {
        const listResponse = await this.pipelineService.findAll(params);
        return plainToInstance(ListPipelineResponseDto, listResponse);
    }

    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        const pipeline = await this.pipelineService.findOne(id);
        return plainToInstance(PipelineResponseDto, pipeline);
    }

    @Put(':id')
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() body: UpdatePipelineDto
    ) {
        const updateResponse = await this.pipelineService.update(id, body);
        return plainToInstance(UpdatePipelineResponseDto, updateResponse);
    }

    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number) {
        const removeResponse = await this.pipelineService.remove(id);
        return plainToInstance(RemovePipelineResponseDto, removeResponse);
    }
}