import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Note } from './entities/note.entity';
import { NoteAssociation } from './entities/note-association.entity';
import { NoteService } from './note.service';
import { NoteAssociationService } from './note-association.service';
import { NoteController } from './note.controller';
import { FileModule } from '../files/file.module';
import { DealModule } from '../deals/deal.module';
import { ContactModule } from '../contacts/contact.module';
import { CompanyModule } from '../companies/company.module';
import { NoteAssociationController } from './note-association.controller';
import { NoteMention } from './entities/note-mention.entity';
import { UserModule } from '../users/user.module';
import { NotificationModule } from '../notifications/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Note, NoteAssociation, NoteMention]),
    FileModule,
    DealModule,
    ContactModule,
    forwardRef(() => CompanyModule),
    UserModule,
    NotificationModule,
  ],
  controllers: [NoteController, NoteAssociationController],
  providers: [NoteService, NoteAssociationService],
  exports: [NoteService],
})
export class NoteModule {}
