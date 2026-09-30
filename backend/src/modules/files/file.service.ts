import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';
import { UploadUrlDto } from './dto/upload-url.dto';
import { Auth } from '../../common/enums/auth.enum';
import { getS3Client, getS3Bucket } from '../../config/aws-s3.config';
import { TrackableType } from './enums/trackable-type.enum';
import { File } from './entities/file.entity';
import { NoteService } from '../notes/note.service';
import { CreateFileDto } from './dto/create-file.dto';
import { BaseFileDto } from './dto/base-file.dto';

interface OwnershipContext {
    organizationId: number;
    trackableId: number;
    trackableType: TrackableType;
}

@Injectable()
export class FileService {
    private s3Client: S3Client;
    private bucket: string;
    private readonly serviceMap: Record<TrackableType, any>;

    constructor(
        private readonly cls: ClsService,
        private readonly configService: ConfigService,
        @InjectRepository(File)
        private readonly fileRepository: Repository<File>,
        @Inject(forwardRef(() => NoteService))
        private readonly noteService: NoteService
    ) {
        this.s3Client = getS3Client(this.configService);
        this.bucket = getS3Bucket(this.configService);
        this.serviceMap = {
            [TrackableType.NOTE]: this.noteService
        }
    }

    async create(params: CreateFileDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);

        await Promise.all([
            this.validateTrackable(params.trackableId, params.trackableType),
            this.validate([params.file], currentUser.organizationId)
        ]);

        const ownershipContext = {
            organizationId: currentUser.organizationId,
            trackableId: params.trackableId,
            trackableType: params.trackableType
        }

        const [createdFile] = await this.createFiles([params.file], ownershipContext);

        return {
            id: createdFile.id,
            originalName: createdFile.originalName,
            message: 'File created successfully.'
        };
    }

    async uploadUrl(params: UploadUrlDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const { originalName } = params;

        const folderName = this.getOrganizationFolderName(currentUser.organizationId)
        const extension = originalName.split('.').pop()?.toLowerCase() || '';
        const uuidName = `${randomUUID()}${extension ? '.' + extension : ''}`;
        const key = `${folderName}/${uuidName}`
        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });
        const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 300 });

        return { uploadUrl, uuidName };
    }

    async getSignedUrl(id: number) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const file = await this.findById(id);

        const folderName = this.getOrganizationFolderName(currentUser.organizationId);
        const key = `${folderName}/${file.uuidName}`;
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });
        const signedUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 300 });

        return { signedUrl };
    }

    async createFiles(files: BaseFileDto[], ownershipContext: OwnershipContext, manager?: EntityManager) {
        const repository = (manager) ? manager.getRepository(File) : this.fileRepository;

        const entities = files.map(file => {
            const extension = file.uuidName.split('.').pop() || '';
            return repository.create({
                ...ownershipContext,
                ...file,
                extension,
            });
        });

        return await repository.save(entities);
    }

    async findById(id: number) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const file = await this.fileRepository.findOne({
            where: { id, organizationId: currentUser.organizationId },
        });
        if (!file) throw new NotFoundException('File not found.');
        return file;
    }

    async remove(id: number) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const file = await this.findById(id);
        await this.fileRepository.remove(file);
        await this.removeFilesFromS3([file], currentUser.organizationId);

        return { message: 'File has been deleted successfully.' };
    }

    async removeFiles(ownershipContext: OwnershipContext) {
        const files = await this.fileRepository.find({ where: ownershipContext });
        if (files.length === 0) return;
        await this.fileRepository.remove(files);
        await this.removeFilesFromS3(files, ownershipContext.organizationId);
    }

    async validate(files: BaseFileDto[], organizationId: number): Promise<void> {
        const folderName = this.getOrganizationFolderName(organizationId);
        const promises = files.map(
            async (file) => {
                try {
                    const key = `${folderName}/${file.uuidName}`
                    const s3HeadObjectCommand = new HeadObjectCommand({
                        Bucket: this.bucket,
                        Key: key
                    });
                    await this.s3Client.send(s3HeadObjectCommand);
                } catch (error) {
                    const statusCode = error?.$metadata?.httpStatusCode;
                    const errorName = error?.name;

                    if (statusCode === 404 || errorName === 'NotFound') {
                        throw new BadRequestException({
                            message: `${file.originalName} file is not uploaded. Please try again.`
                        });
                    }

                    throw new ServiceUnavailableException({
                        message: 'Unable to verify file at the moment. Please try again.',
                    });
                }
            }
        );
        await Promise.all(promises);
    }

    async removeFilesFromS3(files: File[], organizationId: number): Promise<void> {
        const folderName = this.getOrganizationFolderName(organizationId);
        const promises = files.map(
            async (file) => {
                const key = `${folderName}/${file.uuidName}`
                const s3DeleteObjectCommand = new DeleteObjectCommand({
                    Bucket: this.bucket,
                    Key: key
                });
                await this.s3Client.send(s3DeleteObjectCommand);
            }
        )
        await Promise.all(promises);
    }

    async findByTrackable(trackableIds: number[], trackableType: TrackableType, organizationId: number) {
        return this.fileRepository.find({
            where: {
                organizationId,
                trackableId: In(trackableIds),
                trackableType,
            },
        });
    }

    private async validateTrackable(trackableId: number, trackableType: TrackableType): Promise<void> {
        const service = this.serviceMap[trackableType];
        if (!service) throw new BadRequestException({
            message: `Unsupported ${trackableType.toLowerCase()} trackable type.`
        })

        const isValid = await service.isValidIds([trackableId]);
        if (!isValid) throw new NotFoundException(`${trackableType} not found.`);
    }

    private getOrganizationFolderName(organizationId: number) {
        return `organization-${organizationId}`;
    }
}
