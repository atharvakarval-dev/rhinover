import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { getSesClient } from '../../config/aws-ses.config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private sesClient: SESClient;
  private senderEmail: string;
  private senderName: string;

  constructor(private configService: ConfigService) {
    this.sesClient = getSesClient(this.configService);
    this.senderEmail = configService.get<string>('AWS_SES_FROM_EMAIL') || '';
    this.senderName =
      configService.get<string>('AWS_SES_FROM_NAME') || 'Rhinover';

    this.logger.log(
      `Email service initialized with sender: ${this.senderName} <${this.senderEmail}>`,
    );
  }

  async sendEmail(to: string, subject: string, body: string) {
    const params = {
      Destination: { ToAddresses: [to] },
      Message: {
        Body: {
          Html: { Charset: 'UTF-8', Data: body },
        },
        Subject: { Charset: 'UTF-8', Data: subject },
      },
      Source: `${this.senderName} <${this.senderEmail}>`,
    };

    this.logger.log(`Sending email to ${to} from ${params.Source}`);

    try {
      const command = new SendEmailCommand(params);
      const result = await this.sesClient.send(command);
      this.logger.log(`Email sent successfully to ${to}`);
      return result;
    } catch (error) {
      this.logger.error(`Error sending email to ${to}:`, error);
      // Don't throw - let the calling function handle it gracefully
      return { error: error.message };
    }
  }
}
