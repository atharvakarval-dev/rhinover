import {
  BadRequestException,
  Body,
  Controller,
  Logger,
  Post,
  Req,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { createHmac, timingSafeEqual } from 'crypto';
import { plainToInstance } from 'class-transformer';
import { CalendlyService } from './calendly.service';
import { WebhookResponseDto } from './dto/webhook-response.dto';
import { CalendlyWebhookDto } from './dto/calendly-webhook.dto';

interface CalendlyWebhookRequest extends Request {
  rawBody?: Buffer;
}

const SIGNATURE_MAX_AGE_MS = 5 * 60 * 1000;

@Controller('webhooks/calendly')
export class CalendlyController {
  private readonly logger = new Logger(CalendlyController.name);

  constructor(
    private readonly calendlyService: CalendlyService,
    private readonly configService: ConfigService,
  ) {}

  @Post()
  async handleWebhook(
    @Req() request: CalendlyWebhookRequest,
    @Body() payload: CalendlyWebhookDto,
  ) {
    this.verifySignature(request);
    const result = await this.calendlyService.handleWebhook(payload);
    return plainToInstance(WebhookResponseDto, result);
  }

  /**
   * Verifies the `Calendly-Webhook-Signature` header:
   *   `t=<unix seconds>,v1=<hex hmac-sha256 of "{t}.{rawBody}">`
   * CALENDLY_WEBHOOK_SECRET must be configured before the endpoint accepts
   * traffic. Failing closed prevents unsigned writes to CRM records.
   */
  private verifySignature(request: CalendlyWebhookRequest) {
    const secret = this.configService.get<string>('CALENDLY_WEBHOOK_SECRET');
    if (!secret) {
      this.logger.error('CALENDLY_WEBHOOK_SECRET is not configured.');
      throw new ServiceUnavailableException(
        'Calendly webhook verification is not configured.',
      );
    }

    const rawBody = request.rawBody;
    if (!rawBody) {
      throw new BadRequestException(
        'Raw request body unavailable — cannot verify webhook signature.',
      );
    }

    const header = request.headers['calendly-webhook-signature'] as
      | string
      | undefined;
    if (!header) {
      throw new UnauthorizedException(
        'Missing Calendly-Webhook-Signature header.',
      );
    }

    const parts = header.split(',').map((part) => part.split('='));
    const timestampPart = parts.find(([key]) => key === 't')?.[1];
    const signaturePart = parts.find(([key]) => key === 'v1')?.[1];
    if (!timestampPart || !signaturePart) {
      throw new UnauthorizedException(
        'Malformed Calendly-Webhook-Signature header.',
      );
    }

    const timestampMs = parseInt(timestampPart, 10) * 1000;
    if (
      Number.isNaN(timestampMs) ||
      Math.abs(Date.now() - timestampMs) > SIGNATURE_MAX_AGE_MS
    ) {
      throw new UnauthorizedException(
        'Stale Calendly webhook timestamp — possible replay.',
      );
    }

    const expected = createHmac('sha256', secret)
      .update(`${timestampPart}.${rawBody.toString('utf8')}`)
      .digest('hex');
    try {
      const matches = timingSafeEqual(
        Buffer.from(signaturePart, 'hex'),
        Buffer.from(expected, 'hex'),
      );
      if (!matches)
        throw new UnauthorizedException('Invalid Calendly webhook signature.');
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new UnauthorizedException('Invalid Calendly webhook signature.');
    }
  }
}
