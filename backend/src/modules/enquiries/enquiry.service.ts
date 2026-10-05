import { Injectable } from '@nestjs/common';
import { EmailService } from '../../shared/email/email.service';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';

const ENQUIRY_RECIPIENT = 'support@rhinover.com';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

@Injectable()
export class EnquiryService {
  constructor(private readonly emailService: EmailService) {}

  send(enquiry: CreateEnquiryDto) {
    const details: Array<[string, string | undefined]> = [
      ['Name', enquiry.name],
      ['Email', enquiry.email],
      ['Phone', enquiry.phone],
      ['Business', enquiry.businessName],
      ['Industry', enquiry.industry],
      ['Team size', enquiry.teamSize],
      ['Workflow', enquiry.workflow],
      ['Current tools', enquiry.currentTools],
      ['What they want to improve', enquiry.goals],
    ];
    const rows = details
      .filter(([, value]) => value?.trim())
      .map(
        ([label, value]) =>
          `<tr><th align="left" style="padding:10px 16px;border-bottom:1px solid #e8eeeb;color:#52635d">${escapeHtml(label)}</th><td style="padding:10px 16px;border-bottom:1px solid #e8eeeb;color:#173b31">${escapeHtml(value!.trim()).replace(/\n/g, '<br>')}</td></tr>`,
      )
      .join('');

    return this.emailService.sendEmail(
      ENQUIRY_RECIPIENT,
      `New Rhinover enquiry from ${enquiry.name.trim().replace(/[\r\n]+/g, ' ')}`,
      `<div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#173b31"><h1 style="font-size:22px">New onboarding enquiry</h1><p style="color:#52635d">A new enquiry was submitted through the Rhinover onboarding form.</p><table style="width:100%;border-collapse:collapse;border:1px solid #e8eeeb;border-radius:12px">${rows}</table></div>`,
    );
  }
}
