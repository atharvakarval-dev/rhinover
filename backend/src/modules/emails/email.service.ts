import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { gmail_v1, google } from 'googleapis';
import { Auth } from 'src/common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { EmailAccount } from './entities/email-account.entity';
import { Email } from './entities/email.entity';
import { EmailRecipient } from './entities/email-recipient.entity';
import { EmailAttachment } from './entities/email-attachment.entity';
import { EmailSenderService } from './email-sender.service';
import { EmailAccountService } from './email-account.service';
import { EmailAssociationService } from './email-association.service';
import { SendEmailDto } from './dto/send-email.dto';
import { EmailAssociationDto } from './dto/base-email.dto';
import { ListEmailByTrackableDto } from './dto/list-email-by-trackable.dto';
import { UploadedFileDto } from './dto/uploaded-file.dto';
import { EmailStatus } from './enums/email-status.enum';
import { EmailDirection } from './enums/email-direction.enum';
import { EmailProvider } from './enums/email-provider.enum';
import { RecipientType } from './enums/recipient-type.enum';
import { TrackableType } from './enums/trackable-type.enum';
import { TrackableTypePluralMap } from './constants/trackable-type-plural-map.constant';
import { EMAIL_ACCOUNT_CONSTANTS } from './constants/email-account.constant';
import { Deal } from '../deals/entities/deal.entity';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';

type TrackableEntity = Deal | Company | Contact;
type TrackablePlural = (typeof TrackableTypePluralMap)[TrackableType];
type EmailAssociationView = TrackableEntity & { associationId: number };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

@Injectable()
export class EmailService {
  constructor(
    @InjectRepository(EmailAccount)
    private readonly emailAccountRepository: Repository<EmailAccount>,
    @InjectRepository(Email)
    private readonly emailRepository: Repository<Email>,
    @InjectRepository(EmailRecipient)
    private readonly emailRecipientRepository: Repository<EmailRecipient>,
    @InjectRepository(EmailAttachment)
    private readonly emailAttachmentRepository: Repository<EmailAttachment>,
    private readonly emailSender: EmailSenderService,
    private readonly emailAccountService: EmailAccountService,
    private readonly emailAssociationService: EmailAssociationService,
    private readonly cls: ClsService,
  ) {}

  async create(params: SendEmailDto, files: UploadedFileDto[] = []) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { associations, ...emailParams } = params;

    const where: FindOptionsWhere<EmailAccount> = {
      userId: currentUser.id,
      ...(emailParams.accountId && { id: emailParams.accountId }),
      ...(emailParams.fromEmail && { email: emailParams.fromEmail }),
      ...(emailParams.provider && {
        provider: emailParams.provider as EmailProvider,
      }),
    };

    const emailAccount = await this.emailAccountRepository.findOne({ where });
    if (!emailAccount) throw new NotFoundException('Email account not found.');

    await this.emailAssociationService.validate(associations ?? []);

    const attachments = [
      ...(emailParams.attachments || []).map((attachment) => ({
        filename: attachment.filename,
        content: attachment.content,
        contentType: attachment.contentType,
      })),
      ...files.map((file) => ({
        filename: file.originalname,
        content: file.buffer.toString('base64'),
        contentType: file.mimetype,
      })),
    ];

    const attachmentMeta = [
      ...(emailParams.attachments || []).map((attachment) => ({
        filename: attachment.filename,
        size: Buffer.byteLength(attachment.content, 'base64'),
        contentType: attachment.contentType,
      })),
      ...files.map((file) => ({
        filename: file.originalname,
        size: file.buffer.length,
        contentType: file.mimetype,
      })),
    ];

    const messageId = await this.emailSender.send(
      emailAccount,
      emailParams,
      attachments,
    );
    await this.createEmailRecord(
      emailAccount,
      emailParams,
      messageId || '',
      EmailStatus.SENT,
      associations,
      attachmentMeta,
    );

    return { message: 'Email has been sent successfully.' };
  }

  async findByTrackable(
    trackableId: number,
    trackableType: TrackableType,
    params: ListEmailByTrackableDto,
  ) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const [emails, total] = await this.emailRepository
      .createQueryBuilder('emails')
      .innerJoin(
        'emails.emailAssociations',
        'filterAssociation',
        'filterAssociation.trackableId = :trackableId AND filterAssociation.trackableType = :trackableType',
        { trackableId, trackableType },
      )
      .leftJoinAndSelect('emails.emailAssociations', 'emailAssociations')
      .leftJoinAndSelect('emails.emailAttachments', 'emailAttachments')
      .leftJoinAndSelect('emails.recipients', 'recipients')
      .leftJoinAndSelect('emails.user', 'user')
      .where('emails.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      })
      .orderBy('emails.sentAt', 'DESC')
      .take(params.take)
      .skip(params.skip)
      .getManyAndCount();

    const emailAssociations = emails.flatMap(
      (email) => email.emailAssociations || [],
    );
    const emailAssociationPromises =
      this.emailAssociationService.resolve(emailAssociations);
    const emailAssociationResponse = await Promise.all(
      emailAssociationPromises,
    );

    const associationGroups = emailAssociationResponse.reduce<
      Partial<Record<TrackableType, Map<number, TrackableEntity>>>
    >((groups, [trackableType, entities]) => {
      groups[trackableType] = new Map(
        entities.map((entity) => [entity.id, entity]),
      );
      return groups;
    }, {});

    emails.forEach((email) => {
      const associations: Partial<
        Record<TrackablePlural, EmailAssociationView[]>
      > = {};
      email.emailAssociations.forEach((association) => {
        const trackableTypePlural =
          TrackableTypePluralMap[association.trackableType];
        const entity = associationGroups[association.trackableType]?.get(
          association.trackableId,
        );
        if (entity)
          (associations[trackableTypePlural] ||= []).push({
            ...entity,
            associationId: association.id,
          });
      });
      Object.assign(email, {
        associations,
        attachments: email.emailAttachments || [],
      });
    });

    return { emails, total };
  }

  async downloadAttachment(emailId: number, attachmentId: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);

    const email = await this.emailRepository.findOne({
      where: { id: emailId, organizationId: currentUser.organizationId },
      relations: ['emailAccount', 'emailAttachments'],
    });
    if (!email) throw new NotFoundException('Email not found.');

    const attachmentIndex = email.emailAttachments.findIndex(
      (attachment) => attachment.id === attachmentId,
    );
    if (attachmentIndex === -1)
      throw new NotFoundException('Attachment not found.');

    const attachment = email.emailAttachments[attachmentIndex];
    const { emailAccount } = email;
    if (!emailAccount) throw new NotFoundException('Email account not found.');

    if (emailAccount.provider === EmailProvider.SMTP) {
      throw new BadRequestException(
        'Attachment download is not supported for SMTP emails.',
      );
    }

    const content =
      emailAccount.provider === EmailProvider.GMAIL
        ? await this.downloadFromGmail(
            emailAccount,
            email.messageId,
            attachmentIndex,
          )
        : await this.downloadFromMicrosoft(
            emailAccount,
            email.messageId,
            attachmentIndex,
          );

    return {
      content,
      filename: attachment.filename,
      contentType: attachment.contentType || 'application/octet-stream',
    };
  }

  private async downloadFromGmail(
    account: EmailAccount,
    messageId: string,
    attachmentIndex: number,
  ): Promise<Buffer> {
    const client = await this.emailAccountService.getGoogleClient(account);
    const gmail = google.gmail({ version: 'v1', auth: client });

    try {
      const resolvedId = await this.resolveGmailMessageId(gmail, messageId);
      const message = await gmail.users.messages.get({
        userId: 'me',
        id: resolvedId,
        format: 'full',
      });
      const attachmentPart = this.findGmailAttachmentByIndex(
        message.data.payload,
        attachmentIndex,
      );

      if (!attachmentPart?.body?.attachmentId)
        throw new NotFoundException(
          'Attachment not found in the email provider.',
        );

      const attachmentResponse = await gmail.users.messages.attachments.get({
        userId: 'me',
        messageId: resolvedId,
        id: attachmentPart.body.attachmentId,
      });

      const base64Data = (attachmentResponse.data.data || '')
        .replace(/-/g, '+')
        .replace(/_/g, '/');
      return Buffer.from(base64Data, 'base64');
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new ServiceUnavailableException(
        'Unable to download attachment from Gmail at the moment. Please try again.',
      );
    }
  }

  private async downloadFromMicrosoft(
    account: EmailAccount,
    messageId: string,
    attachmentIndex: number,
  ): Promise<Buffer> {
    const token = await this.emailAccountService.getValidToken(account);
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      EMAIL_ACCOUNT_CONSTANTS.MICROSOFT_GRAPH_TIMEOUT_MS,
    );

    try {
      const resolvedId = await this.resolveMicrosoftMessageId(
        messageId,
        token,
        controller.signal,
      );

      const response = await fetch(
        `https://graph.microsoft.com/v1.0/me/messages/${resolvedId}/attachments`,
        {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        if (response.status === 401)
          throw new ServiceUnavailableException(
            'Authentication failed with Microsoft. Please try again.',
          );
        throw new ServiceUnavailableException(
          'Unable to download attachment from Microsoft at the moment. Please try again.',
        );
      }

      const data = (await response.json()) as unknown;
      const values: unknown[] =
        isRecord(data) && Array.isArray(data.value) ? data.value : [];
      const attachment = values[attachmentIndex];

      if (!isRecord(attachment) || typeof attachment.contentBytes !== 'string')
        throw new NotFoundException(
          'Attachment not found in the email provider.',
        );

      return Buffer.from(attachment.contentBytes, 'base64');
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ServiceUnavailableException
      )
        throw error;
      if (error instanceof Error && error.name === 'AbortError')
        throw new ServiceUnavailableException(
          'Microsoft Graph request timed out. Please try again.',
        );
      throw new ServiceUnavailableException(
        'Unable to download attachment from Microsoft at the moment. Please try again.',
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private async resolveGmailMessageId(
    gmail: gmail_v1.Gmail,
    messageId: string,
  ): Promise<string> {
    if (!messageId.startsWith('<') || !messageId.endsWith('>'))
      return messageId;

    const searchResponse = await gmail.users.messages.list({
      userId: 'me',
      q: `rfc822msgid:${messageId.slice(1, -1)}`,
      maxResults: 1,
    });
    const gmailId = searchResponse.data.messages?.[0]?.id;
    if (!gmailId)
      throw new NotFoundException(
        'Internal Gmail message ID could not be resolved.',
      );
    return gmailId;
  }

  private async resolveMicrosoftMessageId(
    messageId: string,
    token: string,
    signal: AbortSignal,
  ): Promise<string> {
    if (!messageId.startsWith('<') || !messageId.endsWith('>'))
      return messageId;

    const searchResponse = await fetch(
      `https://graph.microsoft.com/v1.0/me/messages?$filter=internetMessageId eq '${encodeURIComponent(messageId)}'&$select=id`,
      { headers: { Authorization: `Bearer ${token}` }, signal },
    );
    if (!searchResponse.ok) return messageId;

    const searchData = (await searchResponse.json()) as unknown;
    const values: unknown[] =
      isRecord(searchData) && Array.isArray(searchData.value)
        ? searchData.value
        : [];
    const firstResult = values[0];
    return isRecord(firstResult) && typeof firstResult.id === 'string'
      ? firstResult.id
      : messageId;
  }

  private findGmailAttachmentByIndex(
    payload: gmail_v1.Schema$MessagePart | null | undefined,
    index: number,
  ): gmail_v1.Schema$MessagePart | null {
    const attachments: gmail_v1.Schema$MessagePart[] = [];
    this.collectGmailAttachments(payload, attachments);
    return attachments[index] || null;
  }

  private collectGmailAttachments(
    payload: gmail_v1.Schema$MessagePart | null | undefined,
    attachments: gmail_v1.Schema$MessagePart[],
  ): void {
    if (!payload) return;
    if (payload.filename && payload.body?.attachmentId) {
      attachments.push(payload);
    }
    for (const part of payload.parts || []) {
      this.collectGmailAttachments(part, attachments);
    }
  }

  private async createEmailRecord(
    emailAccount: EmailAccount,
    params: SendEmailDto,
    messageId: string,
    status: EmailStatus,
    associations?: EmailAssociationDto[],
    attachmentMeta?: { filename: string; size: number; contentType?: string }[],
  ) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const recipientList = [
      ...params.to.map((email) => ({
        recipientEmail: email,
        type: RecipientType.TO,
      })),
      ...(params.cc || []).map((email) => ({
        recipientEmail: email,
        type: RecipientType.CC,
      })),
      ...(params.bcc || []).map((email) => ({
        recipientEmail: email,
        type: RecipientType.BCC,
      })),
    ];

    const email = this.emailRepository.create({
      organizationId: currentUser.organizationId,
      userId: currentUser.id,
      emailAccountId: emailAccount.id,
      fromEmail: emailAccount.email,
      fromName: params.fromName || emailAccount.name || emailAccount.email,
      subject: params.subject,
      body: params.body,
      bodyJson: params.bodyJson,
      status,
      direction: EmailDirection.OUTBOUND,
      sentAt: status === EmailStatus.SENT ? new Date() : undefined,
      messageId,
      recipients: recipientList.map((recipient) =>
        this.emailRecipientRepository.create(recipient),
      ),
      emailAssociations: associations,
      emailAttachments: (attachmentMeta || []).map((meta) =>
        this.emailAttachmentRepository.create(meta),
      ),
    });

    return this.emailRepository.save(email);
  }

  async trackClick(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const email = await this.emailRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
    });
    if (!email) throw new NotFoundException('Email not found.');

    email.clicks = (email.clicks || 0) + 1;
    await this.emailRepository.save(email);
    return { message: 'Click tracked successfully.' };
  }
}
