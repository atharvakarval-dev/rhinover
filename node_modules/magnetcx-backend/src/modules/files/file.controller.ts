import { Controller, Post, Body, UseGuards, Param, ParseIntPipe, Delete, Get } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { FileService } from './file.service';
import { UploadUrlDto } from './dto/upload-url.dto';
import { UploadUrlResponseDto } from './dto/upload-url.response.dto';
import { DeleteFileResponseDto } from './dto/delete-file.response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateFileDto } from './dto/create-file.dto';
import { CreateFileResponseDto } from './dto/create-file.response.dto';
import { SignedUrlResponseDto } from './dto/signed-url.response.dto';

@Controller('files')
@UseGuards(JwtAuthGuard)
export class FileController {
    constructor(private readonly fileService: FileService) { }

    @Post()
    async create(@Body() body: CreateFileDto) {
        const createFileResponse = await this.fileService.create(body);
        return plainToInstance(CreateFileResponseDto, createFileResponse);
    }

    @Get(':id/signed-url')
    async getSignedUrl(@Param('id', ParseIntPipe) id: number) {
        const response = await this.fileService.getSignedUrl(id);
        return plainToInstance(SignedUrlResponseDto, response);
    }

    @Post('upload-url')
    async uploadUrl(@Body() body: UploadUrlDto) {
        const response = await this.fileService.uploadUrl(body);
        return plainToInstance(UploadUrlResponseDto, response);
    }

    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number) {
        const response = await this.fileService.remove(id);
        return plainToInstance(DeleteFileResponseDto, response);
    }
}
