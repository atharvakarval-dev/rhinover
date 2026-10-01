import { Allow, IsObject, IsOptional } from 'class-validator';

/** Calendly adds provider-specific fields to each event; validate the payload
 * containers while allowing those provider fields through the global whitelist.
 */
export class CalendlyWebhookDto {
  @IsOptional()
  @IsObject()
  @Allow()
  payload?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  @Allow()
  invitee?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  @Allow()
  scheduled_event?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  @Allow()
  event_type?: Record<string, unknown>;

  @IsOptional()
  @IsObject()
  @Allow()
  tracking?: Record<string, unknown>;

  @IsOptional()
  @Allow()
  email?: string;

  @IsOptional()
  @Allow()
  first_name?: string;

  @IsOptional()
  @Allow()
  last_name?: string;

  @IsOptional()
  @Allow()
  name?: string;

  @IsOptional()
  @Allow()
  questions_and_responses?: unknown;
}
