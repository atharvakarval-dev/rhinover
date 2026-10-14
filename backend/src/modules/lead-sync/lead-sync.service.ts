import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';

import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Lead } from '../leads/entities/lead.entity';
import { LeadStatus, LeadTemperature } from '../leads/enums/lead-status.enum';
import { ActivityService } from '../activites/activity.service';
import { ActionType } from '../activites/enums/action-type.enum';
import { TrackableType } from '../activites/enums/trackable-type.enum';
import { NotificationService } from '../notifications/notification.service';
import { SlaService } from '../sla/sla.service';
import { FacebookPage } from './entities/facebook-page.entity';
import { FacebookLeadForm } from './entities/facebook-lead-form.entity';
import { LeadSyncLog, LeadSyncStatus } from './entities/lead-sync-log.entity';
import { ConnectFacebookPageDto } from './dto/connect-facebook-page.dto';
import { SaveFacebookLeadFormDto } from './dto/save-facebook-form.dto';
import { ListLeadSyncLogsDto } from './dto/list-lead-sync-logs.dto';

const FB_GRAPH_API_VERSION = 'v20.0';
const FB_GRAPH_API_BASE = `https://graph.facebook.com/${FB_GRAPH_API_VERSION}`;

@Injectable()
export class LeadSyncService {
  private readonly logger = new Logger(LeadSyncService.name);

  constructor(
    @InjectRepository(FacebookPage)
    private readonly pageRepository: Repository<FacebookPage>,
    @InjectRepository(FacebookLeadForm)
    private readonly formRepository: Repository<FacebookLeadForm>,
    @InjectRepository(LeadSyncLog)
    private readonly logRepository: Repository<LeadSyncLog>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    private readonly activityService: ActivityService,
    private readonly notificationService: NotificationService,
    private readonly slaService: SlaService,
    private readonly cls: ClsService,
    private readonly dataSource: DataSource,
  ) {}

  private currentUser(): CurrentUserContext {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!user) throw new BadRequestException('User context missing');
    return user;
  }

  private maskToken(token?: string | null): string {
    if (!token) return '';
    if (token.length <= 8) return '********';
    return `${token.slice(0, 4)}...${token.slice(-4)}`;
  }

  // ==================== FACEBOOK PAGES ====================

  async getPages(): Promise<any[]> {
    const user = this.currentUser();
    const pages = await this.pageRepository.find({
      where: { organizationId: user.organizationId },
      order: { createdAt: 'DESC' },
    });

    return pages.map((page) => ({
      ...page,
      accessToken: this.maskToken(page.accessToken),
    }));
  }

  async connectPage(dto: ConnectFacebookPageDto): Promise<FacebookPage> {
    const user = this.currentUser();

    let page = await this.pageRepository.findOne({
      where: {
        organizationId: user.organizationId,
        pageId: dto.pageId,
      },
    });

    if (page) {
      page.pageName = dto.pageName;
      page.accessToken = dto.accessToken;
      if (dto.category) page.category = dto.category;
      if (dto.enabled !== undefined) page.enabled = dto.enabled;
    } else {
      page = this.pageRepository.create({
        organizationId: user.organizationId,
        pageId: dto.pageId,
        pageName: dto.pageName,
        accessToken: dto.accessToken,
        category: dto.category,
        enabled: dto.enabled !== undefined ? dto.enabled : true,
      });
    }

    return await this.pageRepository.save(page);
  }

  async deletePage(id: number): Promise<{ success: boolean }> {
    const user = this.currentUser();
    const page = await this.pageRepository.findOne({
      where: { id, organizationId: user.organizationId },
    });
    if (!page) throw new NotFoundException('Facebook page not found');

    await this.formRepository.delete({
      organizationId: user.organizationId,
      pageId: page.pageId,
    });
    await this.pageRepository.delete({ id: page.id });
    return { success: true };
  }

  // ==================== FACEBOOK LEAD FORMS ====================

  async getForms(): Promise<FacebookLeadForm[]> {
    const user = this.currentUser();
    return await this.formRepository.find({
      where: { organizationId: user.organizationId },
      relations: ['autoAssignUser'],
      order: { createdAt: 'DESC' },
    });
  }

  async saveForm(dto: SaveFacebookLeadFormDto): Promise<FacebookLeadForm> {
    const user = this.currentUser();

    // Verify page belongs to tenant
    const page = await this.pageRepository.findOne({
      where: { organizationId: user.organizationId, pageId: dto.pageId },
    });
    if (!page) {
      throw new BadRequestException('Connected Facebook Page not found for this tenant');
    }

    let form = await this.formRepository.findOne({
      where: {
        organizationId: user.organizationId,
        formId: dto.formId,
      },
    });

    if (form) {
      form.formName = dto.formName;
      form.pageId = dto.pageId;
      if (dto.fieldMapping) form.fieldMapping = dto.fieldMapping;
      if (dto.autoAssignUserId !== undefined) form.autoAssignUserId = dto.autoAssignUserId;
      if (dto.defaultLeadStatus) form.defaultLeadStatus = dto.defaultLeadStatus;
      if (dto.enabled !== undefined) form.enabled = dto.enabled;
    } else {
      form = this.formRepository.create({
        organizationId: user.organizationId,
        pageId: dto.pageId,
        formId: dto.formId,
        formName: dto.formName,
        fieldMapping: dto.fieldMapping || {
          full_name: 'leadName',
          email: 'email',
          phone_number: 'phone',
          company_name: 'companyName',
          city: 'city',
        },
        autoAssignUserId: dto.autoAssignUserId || null,
        defaultLeadStatus: dto.defaultLeadStatus || 'NEW',
        enabled: dto.enabled !== undefined ? dto.enabled : true,
      });
    }

    return await this.formRepository.save(form);
  }

  async deleteForm(id: number): Promise<{ success: boolean }> {
    const user = this.currentUser();
    const form = await this.formRepository.findOne({
      where: { id, organizationId: user.organizationId },
    });
    if (!form) throw new NotFoundException('Lead form not found');

    await this.formRepository.delete({ id: form.id });
    return { success: true };
  }

  /**
   * Fetch lead forms and their field questions directly from Meta Graph API for a connected Page
   */
  async fetchFormsFromMeta(pageId: string): Promise<any[]> {
    const user = this.currentUser();
    const page = await this.pageRepository.findOne({
      where: { organizationId: user.organizationId, pageId },
    });
    if (!page) throw new NotFoundException('Page not found');

    const url = `${FB_GRAPH_API_BASE}/${page.pageId}/leadgen_forms?access_token=${encodeURIComponent(page.accessToken)}&fields=id,name,status,questions`;
    try {
      const res = await this.httpGet(url);
      return res.data || [];
    } catch (err: any) {
      this.logger.error(`Failed to fetch Meta leadgen forms: ${err.message}`);
      throw new BadRequestException(`Meta API Error: ${err.message}`);
    }
  }

  // ==================== MANUAL BACKFILL / SYNC ====================

  async manualSyncFormLeads(formId: string): Promise<{
    totalFetched: number;
    imported: number;
    duplicates: number;
    failed: number;
  }> {
    const user = this.currentUser();
    const form = await this.formRepository.findOne({
      where: { organizationId: user.organizationId, formId },
    });
    if (!form) throw new NotFoundException('Lead form configuration not found');

    const page = await this.pageRepository.findOne({
      where: { organizationId: user.organizationId, pageId: form.pageId },
    });
    if (!page) throw new BadRequestException('Associated Facebook page not found');

    const url = `${FB_GRAPH_API_BASE}/${form.formId}/leads?access_token=${encodeURIComponent(page.accessToken)}&fields=id,created_time,field_data&limit=100`;

    let metaLeads: any[] = [];
    try {
      const res = await this.httpGet(url);
      metaLeads = res.data || [];
    } catch (err: any) {
      throw new BadRequestException(`Meta Graph API error fetching leads: ${err.message}`);
    }

    let imported = 0;
    let duplicates = 0;
    let failed = 0;

    for (const rawLead of metaLeads) {
      const result = await this.processSingleMetaLead(
        user.organizationId,
        form,
        rawLead,
      );
      if (result.status === LeadSyncStatus.SUCCESS) imported++;
      else if (result.status === LeadSyncStatus.DUPLICATE) duplicates++;
      else failed++;
    }

    form.lastSyncedAt = new Date();
    await this.formRepository.save(form);

    return {
      totalFetched: metaLeads.length,
      imported,
      duplicates,
      failed,
    };
  }

  // ==================== SYNC LOGS & RETRY ====================

  async getLogs(dto: ListLeadSyncLogsDto): Promise<{ items: LeadSyncLog[]; total: number }> {
    const user = this.currentUser();
    const qb = this.logRepository
      .createQueryBuilder('log')
      .leftJoinAndSelect('log.createdLead', 'createdLead')
      .where('log.organizationId = :organizationId', {
        organizationId: user.organizationId,
      });

    if (dto.status) {
      qb.andWhere('log.status = :status', { status: dto.status });
    }
    if (dto.formId) {
      qb.andWhere('log.formId = :formId', { formId: dto.formId });
    }

    const page = dto.page || 1;
    const limit = dto.limit || 50;

    qb.orderBy('log.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async retryFailedSync(logId: number): Promise<{ success: boolean; leadId?: number }> {
    const user = this.currentUser();
    const log = await this.logRepository.findOne({
      where: { id: logId, organizationId: user.organizationId },
    });
    if (!log) throw new NotFoundException('Lead sync log not found');

    if (!log.formId) {
      throw new BadRequestException('Cannot retry sync without form ID');
    }

    const form = await this.formRepository.findOne({
      where: { organizationId: user.organizationId, formId: log.formId },
    });
    if (!form) throw new NotFoundException('Associated Lead form not found');

    const page = await this.pageRepository.findOne({
      where: { organizationId: user.organizationId, pageId: form.pageId },
    });
    if (!page) throw new BadRequestException('Associated Facebook page not found');

    log.retryCount += 1;

    let rawLead = log.payload;
    if (!rawLead?.field_data && log.leadgenId) {
      try {
        const url = `${FB_GRAPH_API_BASE}/${log.leadgenId}?access_token=${encodeURIComponent(page.accessToken)}&fields=id,created_time,field_data`;
        rawLead = await this.httpGet(url);
      } catch (err: any) {
        log.errorReason = `Meta Graph API retry fetch failed: ${err.message}`;
        await this.logRepository.save(log);
        throw new BadRequestException(log.errorReason);
      }
    }

    const result = await this.processSingleMetaLead(
      user.organizationId,
      form,
      rawLead,
      log,
    );

    if (result.status === LeadSyncStatus.FAILED) {
      throw new BadRequestException(result.error || 'Retry failed');
    }

    return { success: true, leadId: result.leadId };
  }

  // ==================== WEBHOOK HANDLING ====================

  verifyWebhookChallenge(query: {
    'hub.mode'?: string;
    'hub.verify_token'?: string;
    'hub.challenge'?: string;
  }): string {
    const mode = query['hub.mode'];
    const token = query['hub.verify_token'];
    const challenge = query['hub.challenge'];

    const expectedToken =
      process.env.FB_LEADGEN_VERIFY_TOKEN ||
      process.env.WHATSAPP_VERIFY_TOKEN ||
      'rhinover_leadgen_verify_token';

    if (mode === 'subscribe' && token === expectedToken) {
      this.logger.log('Meta Lead Ads Webhook verified successfully');
      return challenge || 'CHALLENGE_ACCEPTED';
    }

    throw new ForbiddenException('Meta webhook verification token mismatch');
  }

  async handleWebhookPayload(payload: Record<string, any>): Promise<{ success: boolean }> {
    if (payload.object !== 'page') {
      return { success: true };
    }

    for (const entry of payload.entry || []) {
      const pageId = entry.id;
      for (const change of entry.changes || []) {
        if (change.field === 'leadgen') {
          const val = change.value;
          const formId = val.form_id;
          const leadgenId = val.leadgen_id;

          // Find form & page config
          const form = await this.formRepository.findOne({
            where: { formId, enabled: true },
          });

          if (!form) {
            this.logger.warn(`Received leadgen for unconfigured or disabled form: ${formId}`);
            continue;
          }

          const page = await this.pageRepository.findOne({
            where: {
              organizationId: form.organizationId,
              pageId: form.pageId,
              enabled: true,
            },
          });

          if (!page) {
            this.logger.warn(`No active Facebook page credentials found for form: ${formId}`);
            continue;
          }

          // Fetch lead details from Meta Graph API
          let rawLead: any = null;
          try {
            const url = `${FB_GRAPH_API_BASE}/${leadgenId}?access_token=${encodeURIComponent(page.accessToken)}&fields=id,created_time,field_data`;
            rawLead = await this.httpGet(url);
          } catch (err: any) {
            this.logger.error(`Error fetching leadgen ${leadgenId} from Meta: ${err.message}`);
            await this.logRepository.save(
              this.logRepository.create({
                organizationId: form.organizationId,
                source: 'Facebook',
                leadgenId,
                formId,
                payload: { webhookChange: val },
                status: LeadSyncStatus.FAILED,
                errorReason: `Meta Graph API fetch error: ${err.message}`,
              }),
            );
            continue;
          }

          await this.processSingleMetaLead(form.organizationId, form, rawLead);
        }
      }
    }

    return { success: true };
  }

  // ==================== CORE INGESTION & MAPPING ====================

  async processSingleMetaLead(
    organizationId: number,
    form: FacebookLeadForm,
    rawLead: any,
    existingLog?: LeadSyncLog,
  ): Promise<{ status: LeadSyncStatus; leadId?: number; error?: string }> {
    const leadgenId = String(rawLead.id || rawLead.leadgen_id || '');
    const log =
      existingLog ||
      this.logRepository.create({
        organizationId,
        source: 'Facebook',
        leadgenId,
        formId: form.formId,
        payload: rawLead,
      });

    // 1. Primary deduplication by facebook_lead_id
    if (leadgenId) {
      const existingLead = await this.leadRepository.findOne({
        where: {
          organizationId,
          facebookLeadId: leadgenId,
        },
      });

      if (existingLead) {
        log.status = LeadSyncStatus.DUPLICATE;
        log.errorReason = `Duplicate leadgen_id: ${leadgenId}`;
        log.createdLeadId = existingLead.id;
        await this.logRepository.save(log);
        return { status: LeadSyncStatus.DUPLICATE, leadId: existingLead.id };
      }
    }

    // 2. Parse field_data array into key-value map
    const questionValues: Record<string, string> = {};
    if (Array.isArray(rawLead.field_data)) {
      for (const item of rawLead.field_data) {
        if (item.name && Array.isArray(item.values) && item.values.length > 0) {
          questionValues[item.name] = item.values[0];
        }
      }
    }

    // 3. Map question keys to Lead columns
    const mapping = form.fieldMapping || {};
    const mappedProps: Record<string, any> = {};

    for (const [questionKey, leadField] of Object.entries(mapping)) {
      if (questionValues[questionKey] !== undefined) {
        mappedProps[leadField] = questionValues[questionKey];
      }
    }

    // Fallback name derivation
    let leadName = mappedProps.leadName;
    if (!leadName) {
      const first = questionValues['first_name'] || questionValues['first name'] || '';
      const last = questionValues['last_name'] || questionValues['last name'] || '';
      const combined = `${first} ${last}`.trim();
      leadName = combined || mappedProps.email || `Facebook Lead ${leadgenId.slice(-6)}`;
    }

    const email = mappedProps.email || questionValues['email'] || null;
    const phone = mappedProps.phone || mappedProps.phone_number || questionValues['phone_number'] || null;
    const companyName = mappedProps.companyName || questionValues['company_name'] || null;
    const city = mappedProps.city || questionValues['city'] || null;
    const country = mappedProps.country || questionValues['country'] || null;
    const jobTitle = mappedProps.jobTitle || questionValues['job_title'] || null;

    // 4. Secondary deduplication by existing email or phone in organization
    if (email || phone) {
      const duplicateCriteria: any[] = [];
      if (email) duplicateCriteria.push({ organizationId, email, deletedAt: null });
      if (phone) duplicateCriteria.push({ organizationId, phone, deletedAt: null });

      const existingMatch = await this.leadRepository.findOne({
        where: duplicateCriteria,
      });

      if (existingMatch) {
        // Log activity on existing lead that user resubmitted ad form
        await this.activityService.create({
          organizationId,
          trackableId: existingMatch.id,
          trackableType: TrackableType.LEAD,
          action: ActionType.UPDATE,
          parameters: {
            source: 'Facebook Lead Ad Resubmission',
            formName: form.formName,
            leadgenId,
          },
          ownerId: existingMatch.ownerId || form.autoAssignUserId || 0,
        });

        log.status = LeadSyncStatus.DUPLICATE;
        log.errorReason = `Existing lead found with matching email (${email}) or phone (${phone})`;
        log.createdLeadId = existingMatch.id;
        await this.logRepository.save(log);
        return { status: LeadSyncStatus.DUPLICATE, leadId: existingMatch.id };
      }
    }

    // 5. Transactional Lead Creation & SLA trigger
    try {
      const savedLead = await this.dataSource.transaction(async (manager) => {
        const lead = manager.create(Lead, {
          organizationId,
          leadName,
          email,
          phone,
          companyName,
          city,
          country,
          jobTitle,
          source: 'Facebook',
          facebookLeadId: leadgenId || null,
          facebookFormId: form.formId,
          ownerId: form.autoAssignUserId || null,
          status: (form.defaultLeadStatus as LeadStatus) || LeadStatus.NEW,
          leadTemperature: LeadTemperature.WARM,
          leadScore: 15, // Facebook ad form submission gets initial intent score
        });

        const created = await manager.save(lead);

        // Record creation activity
        await this.activityService.create(
          {
            organizationId,
            trackableId: created.id,
            trackableType: TrackableType.LEAD,
            action: ActionType.CREATE,
            parameters: {
              leadName: created.leadName,
              source: 'Facebook Lead Ad',
              formName: form.formName,
              leadgenId,
            },
            ownerId: created.ownerId || 0,
          },
          manager,
        );

        // Apply SLA policy
        await this.slaService.applyPolicyToLead(created, manager);

        return created;
      });

      // Send in-app notification if assigned to user
      if (savedLead.ownerId) {
        await this.notificationService.create({
          organizationId,
          userId: savedLead.ownerId,
          title: `New Facebook Lead: ${savedLead.leadName}`,
          message: `Form "${form.formName}" submitted from Facebook Ads.`,
          type: 'lead_assigned',
          metadata: {
            leadId: savedLead.id,
            formId: form.formId,
            source: 'Facebook',
          },
        } as any);
      }

      log.status = LeadSyncStatus.SUCCESS;
      log.createdLeadId = savedLead.id;
      log.errorReason = null;
      await this.logRepository.save(log);

      return { status: LeadSyncStatus.SUCCESS, leadId: savedLead.id };
    } catch (err: any) {
      this.logger.error(`Failed to create lead from Facebook ad: ${err.message}`, err.stack);
      log.status = LeadSyncStatus.FAILED;
      log.errorReason = err.message;
      await this.logRepository.save(log);
      return { status: LeadSyncStatus.FAILED, error: err.message };
    }
  }

  // ==================== HTTP CLIENT HELPER ====================

  /**
   * Protected HTTP GET method so tests can spyOn or override
   */
  async httpGet(url: string): Promise<any> {
    const res = await fetch(url);
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`HTTP ${res.status}: ${errBody}`);
    }
    return await res.json();
  }
}
