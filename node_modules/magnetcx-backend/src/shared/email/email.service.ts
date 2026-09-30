import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import { getSesClient } from '../../config/aws-ses.config';

@Injectable()
export class EmailService {
    private sesClient: SESClient;
    private senderEmail: string;
    private senderName: string;

    constructor(private configService: ConfigService) {
        this.sesClient = getSesClient(this.configService);
        this.senderEmail = configService.get<string>('AWS_SES_FROM_EMAIL')  || '';
        this.senderName = configService.get<string>('AWS_SES_FROM_NAME') || 'MagnetCX';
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

        try {
            const command = new SendEmailCommand(params);
            const result = await this.sesClient.send(command);
            return result;
        } catch (error) {
            console.error('Error sending email:', error);
            throw error;
        }
    }
}