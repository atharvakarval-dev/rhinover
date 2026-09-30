import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileService } from './file.service';
import { FileController } from './file.controller';
import { File } from './entities/file.entity';
import { NoteModule } from '../notes/note.module';

@Module({
    imports: [TypeOrmModule.forFeature([File]), forwardRef(() => NoteModule)],
    controllers: [FileController],
    providers: [FileService],
    exports: [FileService],
})
export class FileModule {}
