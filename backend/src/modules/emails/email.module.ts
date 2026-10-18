import { Module, forwardRef } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { getJwtConfig } from '../../config/jwt.config';
import { EmailService } from './email.service';
import { EmailController } from './email.controller';
import { EmailAssociationController } from './email-association.controller';
import { EmailAccountService } from './email-account.service';
import { EmailSenderService } from './email-sender.service';
import { EmailAssociationService } from './email-association.service';
import { EmailAccount } from './entities/email-account.entity';
import { Email } from './entities/email.entity';
import { EmailRecipient } from './entities/email-recipient.entity';
import { EmailAssociation } from './entities/email-association.entity';
import { EmailAttachment } from './entities/email-attachment.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { User } from '../users/entities/user.entity';
import { DealModule } from '../deals/deal.module';
import { CompanyModule } from '../companies/company.module';
import { ContactModule } from '../contacts/contact.module';
import { EmailAccountController } from './email-account.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EmailAccount,
      Email,
      EmailRecipient,
      EmailAssociation,
      EmailAttachment,
      Contact,
      User,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => getJwtConfig(configService),
    }),
    forwardRef(() => DealModule),
    forwardRef(() => CompanyModule),
    forwardRef(() => ContactModule),
  ],
  controllers: [
    EmailController,
    EmailAssociationController,
    EmailAccountController,
  ],
  providers: [
    EmailService,
    EmailAccountService,
    EmailSenderService,
    EmailAssociationService,
  ],
  exports: [
    EmailService,
    EmailAccountService,
    EmailSenderService,
    EmailAssociationService,
  ],
})
export class EmailModule {}
