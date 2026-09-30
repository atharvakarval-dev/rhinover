import { Controller, Post, Get, Body, Param, ParseIntPipe, UseInterceptors, UploadedFiles, UseGuards, HttpCode, StreamableFile } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { plainToInstance } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EmailService } from './email.service';
import { SendEmailDto } from './dto/send-email.dto';
import { SendEmailResponseDto } from './dto/send-email.response.dto';
import { UploadedFileDto } from './dto/uploaded-file.dto';


@Controller('emails')
export class EmailController {
    constructor(
        private readonly emailService: EmailService
    ) { }

    @Post('send')
    @HttpCode(200)
    @UseGuards(JwtAuthGuard)
    @UseInterceptors(FilesInterceptor('attachments'))
    async sendEmail(@Body() body: SendEmailDto, @UploadedFiles() files: UploadedFileDto[]) {
        const response = await this.emailService.create(body, files);
        return plainToInstance(SendEmailResponseDto, response);
    }

    @Get(':id/attachments/:attachmentId/download')
    @UseGuards(JwtAuthGuard)
    async downloadAttachment(
        @Param('id', ParseIntPipe) id: number,
        @Param('attachmentId', ParseIntPipe) attachmentId: number,
    ) {
        const { content, filename, contentType } = await this.emailService.downloadAttachment(id, attachmentId);
        
        return new StreamableFile(content, {
            type: contentType,
            disposition: `attachment; filename="${encodeURIComponent(filename)}"`,
        });
    }

    @Post(':id/click')
    @HttpCode(200)
    @UseGuards(JwtAuthGuard)
    async trackClick(@Param('id', ParseIntPipe) id: number) {
        const response = await this.emailService.trackClick(id);
        return response;
    }
}
