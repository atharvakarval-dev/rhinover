import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactController } from './contact.controller';
import { ContactService } from './contact.service';
import { Contact } from './entities/contact.entity';
import { NoteModule } from '../notes/note.module';
import { TaskModule } from '../tasks/task.module';
import { EmailModule } from '../emails/email.module';
import { Company } from '../companies/entities/company.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { RecordAssociation } from '../associations/entities/record-association.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Contact,
      Company,
      OrganizationUser,
      RecordAssociation,
    ]),
    forwardRef(() => NoteModule),
    forwardRef(() => TaskModule),
    forwardRef(() => EmailModule),
  ],
  controllers: [ContactController],
  providers: [ContactService],
  exports: [ContactService],
})
export class ContactModule {}
