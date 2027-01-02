import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThan, IsNull } from 'typeorm';
import * as crypto from 'crypto';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { CompanyEnrichment } from './entities/company-enrichment.entity';
import { EnrichmentTask } from './entities/enrichment-task.entity';
import { EnrichmentStatus } from './enums/enrichment-status.enum';

export type EnrichmentQueueSubject =
  | {
      kind: 'contact';
      id: string;
      name: string;
      email: string | null;
      imageUrl: string | null;
    }
  | {
      kind: 'company';
      id: string;
      name: string;
      logoUrl: string | null;
      logoDarkUrl: string | null;
      logoTone: string | null;
    };

export type EnrichmentQueueRow = {
  id: string;
  state: 'running' | 'queued' | 'failed';
  line: string;
  startedAt: string | null;
  subject: EnrichmentQueueSubject;
};

export type EnrichmentScheduledRow = {
  id: string;
  due: string;
  subject: EnrichmentQueueSubject;
};

export type EnrichmentQueue = {
  rows: EnrichmentQueueRow[];
  total: number;
  scheduled: EnrichmentScheduledRow[];
  scheduledTotal: number;
};

@Injectable()
export class EnrichmentService {
  private readonly logger = new Logger(EnrichmentService.name);
  private readonly queueCache = new Map<number, { expiresAt: number; data: EnrichmentQueue }>();

  private clearQueueCache(organizationId: number) {
    this.queueCache.delete(organizationId);
  }

  constructor(
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
    @InjectRepository(Contact)
    private readonly contactRepo: Repository<Contact>,
    @InjectRepository(CompanyEnrichment)
    private readonly companyEnrichmentRepo: Repository<CompanyEnrichment>,
    @InjectRepository(EnrichmentTask)
    private readonly taskRepo: Repository<EnrichmentTask>,
  ) {}

  /**
   * Enrich a company: logo, brand tone, social links, firmographics
   */
  async enrichCompany(organizationId: number, companyId: number): Promise<Company> {
    const company = await this.companyRepo.findOne({
      where: { id: companyId, organizationId },
    });

    if (!company) {
      throw new Error(`Company #${companyId} not found`);
    }

    company.enrichmentStatus = EnrichmentStatus.RUNNING;
    company.enrichmentError = null;
    await this.companyRepo.save(company);

    try {
      const rawDomain = company.domain || company.name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com';
      const cleanDomain = rawDomain
        .replace(/^https?:\/\//i, '')
        .replace(/\/.*$/, '')
        .toLowerCase()
        .trim();

      const clearbitLogo = `https://logo.clearbit.com/${cleanDomain}`;
      const googleFavicon = `https://www.google.com/s2/favicons?domain=${cleanDomain}&sz=128`;
      const domainSlug = cleanDomain.split('.')[0] || 'company';

      company.domain = cleanDomain;
      company.iconUrl = company.iconUrl || clearbitLogo;
      company.iconDarkUrl = company.iconDarkUrl || googleFavicon;
      company.iconTone = company.iconTone || 'light';

      if (!company.linkedinUrl) {
        company.linkedinUrl = `https://www.linkedin.com/company/${domainSlug}`;
      }
      if (!company.twitterUrl) {
        company.twitterUrl = `https://x.com/${domainSlug}`;
      }
      if (!company.githubUrl) {
        company.githubUrl = `https://github.com/${domainSlug}`;
      }

      company.enrichmentStatus = EnrichmentStatus.COMPLETE;
      company.enrichedAt = new Date();
      company.enrichmentError = null;

      const savedCompany = await this.companyRepo.save(company);

      // Save raw enrichment payload
      let existingEnrichment = await this.companyEnrichmentRepo.findOne({
        where: { organizationId, companyId },
      });
      if (!existingEnrichment) {
        existingEnrichment = this.companyEnrichmentRepo.create({ organizationId, companyId });
      }
      existingEnrichment.source = 'automated-clearbit-favicons';
      existingEnrichment.raw = {
        domain: cleanDomain,
        clearbitLogo,
        googleFavicon,
        domainSlug,
        enrichedAt: new Date().toISOString(),
      };
      existingEnrichment.fetchedAt = new Date();
      await this.companyEnrichmentRepo.save(existingEnrichment);

      // Complete any queued tasks for this company
      await this.taskRepo.update(
        { organizationId, companyId, finishedAt: IsNull() },
        {
          status: EnrichmentStatus.COMPLETE,
          finishedAt: new Date(),
          errorMessage: null,
        },
      );

      this.logger.log(`Enriched company #${companyId} (${cleanDomain}) successfully`);
      this.clearQueueCache(organizationId);
      return savedCompany;
    } catch (err: any) {
      this.logger.error(`Failed to enrich company #${companyId}: ${err.message}`, err.stack);
      company.enrichmentStatus = EnrichmentStatus.FAILED;
      company.enrichmentError = err.message || 'Enrichment failed';
      await this.companyRepo.save(company);

      await this.taskRepo.update(
        { organizationId, companyId, finishedAt: IsNull() },
        {
          status: EnrichmentStatus.FAILED,
          errorMessage: company.enrichmentError,
        },
      );

      this.clearQueueCache(organizationId);
      return company;
    }
  }

  /**
   * Enrich a contact: avatar (Gravatar/Unavatar), seniority & function heuristics, social links
   */
  async enrichContact(organizationId: number, contactId: number): Promise<Contact> {
    const contact = await this.contactRepo.findOne({
      where: { id: contactId, organizationId },
    });

    if (!contact) {
      throw new Error(`Contact #${contactId} not found`);
    }

    contact.enrichmentStatus = EnrichmentStatus.RUNNING;
    contact.enrichmentError = null;
    await this.contactRepo.save(contact);

    try {
      const email = contact.email ? contact.email.toLowerCase().trim() : '';

      if (email && !contact.imageUrl) {
        const md5Hash = crypto.createHash('md5').update(email).digest('hex');
        contact.imageUrl = `https://unavatar.io/${encodeURIComponent(email)}?fallback=https://www.gravatar.com/avatar/${md5Hash}?d=mp`;
      }

      // Seniority & Function Inference from Job Title
      if (contact.jobTitle) {
        if (!contact.seniority) {
          contact.seniority = this.inferSeniority(contact.jobTitle);
        }
        if (!contact.function) {
          contact.function = this.inferFunction(contact.jobTitle);
        }
      }

      // Infer LinkedIn search if empty
      if (!contact.linkedinUrl && (contact.firstName || contact.lastName)) {
        const fullName = [contact.firstName, contact.lastName].filter(Boolean).join(' ');
        contact.linkedinUrl = `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(fullName)}`;
      }

      contact.enrichmentStatus = EnrichmentStatus.COMPLETE;
      contact.enrichedAt = new Date();
      contact.enrichmentError = null;

      const savedContact = await this.contactRepo.save(contact);

      // Complete any queued tasks for this contact
      await this.taskRepo.update(
        { organizationId, contactId, finishedAt: IsNull() },
        {
          status: EnrichmentStatus.COMPLETE,
          finishedAt: new Date(),
          errorMessage: null,
        },
      );

      this.logger.log(`Enriched contact #${contactId} (${contact.email}) successfully`);
      this.clearQueueCache(organizationId);
      return savedContact;
    } catch (err: any) {
      this.logger.error(`Failed to enrich contact #${contactId}: ${err.message}`, err.stack);
      contact.enrichmentStatus = EnrichmentStatus.FAILED;
      contact.enrichmentError = err.message || 'Enrichment failed';
      await this.contactRepo.save(contact);

      await this.taskRepo.update(
        { organizationId, contactId, finishedAt: IsNull() },
        {
          status: EnrichmentStatus.FAILED,
          errorMessage: contact.enrichmentError,
        },
      );

      this.clearQueueCache(organizationId);
      return contact;
    }
  }

  /**
   * Retrieve the live enrichment queue, formatting active and scheduled tasks
   */
  async getQueue(organizationId: number, limit = 20): Promise<EnrichmentQueue> {
    const cached = this.queueCache.get(organizationId);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data;
    }

    const now = new Date();
    const staleThreshold = new Date(now.getTime() - 10 * 60 * 1000);

    // Auto-seed genuinely pending records only
    await this.ensurePendingTasksSeeded(organizationId);

    const [dueTasksRaw, scheduledTasksRaw] = await Promise.all([
      this.taskRepo.find({
        where: {
          organizationId,
          finishedAt: IsNull(),
          dueAt: LessThanOrEqual(now),
        },
        order: { priority: 'DESC', dueAt: 'ASC' },
        take: limit * 2,
        relations: ['company', 'contact'],
      }),
      this.taskRepo.find({
        where: {
          organizationId,
          finishedAt: IsNull(),
          dueAt: MoreThan(now),
        },
        order: { dueAt: 'ASC' },
        take: limit * 2,
        relations: ['company', 'contact'],
      }),
    ]);

    const orphanIds: number[] = [];
    const failedStaleIds: number[] = [];

    const partitionTask = (t: EnrichmentTask) => {
      const hasLiveTarget =
        (t.companyId != null && Boolean(t.company)) ||
        (t.contactId != null && Boolean(t.contact));
      if (!hasLiveTarget) {
        orphanIds.push(t.id);
        return false;
      }
      if (
        t.status === EnrichmentStatus.FAILED ||
        t.attempts >= 3 ||
        (t.startedAt && t.startedAt.getTime() < staleThreshold.getTime())
      ) {
        failedStaleIds.push(t.id);
        return false;
      }
      return true;
    };

    const dueTasks = dueTasksRaw.filter(partitionTask).slice(0, limit);
    const scheduledTasks = scheduledTasksRaw.filter(partitionTask).slice(0, limit);

    if (orphanIds.length > 0) {
      await this.taskRepo
        .createQueryBuilder()
        .update(EnrichmentTask)
        .set({ finishedAt: now, status: EnrichmentStatus.COMPLETE })
        .where('id IN (:...ids)', { ids: orphanIds })
        .execute();
    }

    if (failedStaleIds.length > 0) {
      await this.taskRepo
        .createQueryBuilder()
        .update(EnrichmentTask)
        .set({ finishedAt: now, status: EnrichmentStatus.FAILED })
        .where('id IN (:...ids)', { ids: failedStaleIds })
        .execute();
    }

    const rows: EnrichmentQueueRow[] = dueTasks.map((t) => {
      const subject = this.formatSubject(t);
      const isRunning = t.leasedUntil && t.leasedUntil.getTime() > now.getTime();
      const state: 'running' | 'queued' | 'failed' =
        t.status === EnrichmentStatus.FAILED || t.attempts >= 3
          ? 'failed'
          : isRunning || t.status === EnrichmentStatus.RUNNING
          ? 'running'
          : 'queued';

      let line = 'Waiting';
      if (state === 'failed') line = 'Could not look this up';
      else if (state === 'running') {
        if (t.kind === 'brand' || t.kind === 'company-profile') line = 'Fetching company logo & details';
        else if (t.kind === 'portrait') line = 'Finding profile photo';
        else line = 'Looking them up';
      }

      return {
        id: String(t.id),
        state,
        line,
        startedAt: t.startedAt ? t.startedAt.toISOString() : null,
        subject,
      };
    });

    const scheduled: EnrichmentScheduledRow[] = scheduledTasks.map((t) => ({
      id: String(t.id),
      due: this.formatDueLabel(t.dueAt, now),
      subject: this.formatSubject(t),
    }));

    const result: EnrichmentQueue = {
      rows,
      total: rows.length,
      scheduled,
      scheduledTotal: scheduled.length,
    };

    this.queueCache.set(organizationId, {
      expiresAt: Date.now() + 20_000,
      data: result,
    });

    return result;
  }

  /**
   * Run all pending enrichments in the organization
   */
  async runPending(organizationId: number): Promise<{ processedCompanies: number; processedContacts: number }> {
    const [pendingCompanies, pendingContacts] = await Promise.all([
      this.companyRepo.find({
        where: {
          organizationId,
          enrichmentStatus: EnrichmentStatus.PENDING,
          deletedAt: IsNull(),
        },
        take: 25,
      }),
      this.contactRepo.find({
        where: {
          organizationId,
          enrichmentStatus: EnrichmentStatus.PENDING,
          deletedAt: IsNull(),
        },
        take: 25,
      }),
    ]);

    let processedCompanies = 0;
    for (const c of pendingCompanies) {
      await this.enrichCompany(organizationId, c.id);
      processedCompanies++;
    }

    let processedContacts = 0;
    for (const con of pendingContacts) {
      await this.enrichContact(organizationId, con.id);
      processedContacts++;
    }

    this.clearQueueCache(organizationId);
    return { processedCompanies, processedContacts };
  }

  private async ensurePendingTasksSeeded(organizationId: number): Promise<void> {
    const existingCount = await this.taskRepo.count({
      where: { organizationId, finishedAt: IsNull() },
    });

    if (existingCount > 0) return;

    // Seed only genuinely PENDING, non-deleted records
    const [pendingCompanies, pendingContacts] = await Promise.all([
      this.companyRepo.find({
        where: {
          organizationId,
          enrichmentStatus: EnrichmentStatus.PENDING,
          deletedAt: IsNull(),
        },
        take: 10,
      }),
      this.contactRepo.find({
        where: {
          organizationId,
          enrichmentStatus: EnrichmentStatus.PENDING,
          deletedAt: IsNull(),
        },
        take: 10,
      }),
    ]);

    const newTasks: EnrichmentTask[] = [];
    for (const c of pendingCompanies) {
      newTasks.push(
        this.taskRepo.create({
          organizationId,
          companyId: c.id,
          kind: 'brand',
          status: EnrichmentStatus.PENDING,
          dueAt: new Date(),
          priority: 1,
        }),
      );
    }

    for (const con of pendingContacts) {
      newTasks.push(
        this.taskRepo.create({
          organizationId,
          contactId: con.id,
          kind: 'portrait',
          status: EnrichmentStatus.PENDING,
          dueAt: new Date(),
          priority: 1,
        }),
      );
    }

    if (newTasks.length > 0) {
      await this.taskRepo.save(newTasks);
    }
  }

  private formatSubject(task: EnrichmentTask): EnrichmentQueueSubject {
    if (task.contact) {
      return {
        kind: 'contact',
        id: String(task.contact.id),
        name: [task.contact.firstName, task.contact.lastName].filter(Boolean).join(' ') || task.contact.email || 'Unnamed contact',
        email: task.contact.email,
        imageUrl: task.contact.imageUrl,
      };
    }

    if (task.company) {
      return {
        kind: 'company',
        id: String(task.company.id),
        name: task.company.name,
        logoUrl: task.company.iconUrl,
        logoDarkUrl: task.company.iconDarkUrl,
        logoTone: task.company.iconTone,
      };
    }

    return {
      kind: 'company',
      id: String(task.companyId || task.id),
      name: 'Pending Record',
      logoUrl: null,
      logoDarkUrl: null,
      logoTone: null,
    };
  }

  private formatDueLabel(dueAt: Date, now: Date): string {
    const diffMs = dueAt.getTime() - now.getTime();
    const dayMs = 24 * 60 * 60 * 1000;
    if (diffMs < dayMs) return 'Later today';
    const days = Math.floor(diffMs / dayMs);
    if (days === 1) return 'Tomorrow';
    if (days < 14) return `In ${days} days`;
    return `In ${Math.round(days / 7)} weeks`;
  }

  private inferSeniority(jobTitle: string): string {
    const title = jobTitle.toLowerCase();
    if (/\b(ceo|cto|cfo|cmo|coo|cro|cpo|chief|founder|co-founder|president|managing director|partner|owner)\b/.test(title)) {
      return 'c-level';
    }
    if (/\b(vp|vice president|evp|svp|head of)\b/.test(title)) {
      return 'vp';
    }
    if (/\b(director|group lead|lead)\b/.test(title)) {
      return 'director';
    }
    if (/\b(manager|lead manager|supervisor|coordinator)\b/.test(title)) {
      return 'manager';
    }
    if (/\b(senior|sr\.|staff|principal)\b/.test(title)) {
      return 'senior';
    }
    return 'individual-contributor';
  }

  private inferFunction(jobTitle: string): string {
    const title = jobTitle.toLowerCase();
    if (/\b(engineer|developer|architect|devops|sre|software|technical|backend|frontend|fullstack|data|machine learning|ai)\b/.test(title)) {
      return 'engineering';
    }
    if (/\b(sales|account executive|business development|ae|bdr|sdr|revenue|commercial)\b/.test(title)) {
      return 'sales';
    }
    if (/\b(marketing|growth|content|seo|brand|communications|pr|demand)\b/.test(title)) {
      return 'marketing';
    }
    if (/\b(product|product manager|pm|scrum master|owner)\b/.test(title)) {
      return 'product';
    }
    if (/\b(design|designer|ux|ui|creative|art)\b/.test(title)) {
      return 'design';
    }
    if (/\b(finance|accounting|controller|auditor|payroll|tax)\b/.test(title)) {
      return 'finance';
    }
    if (/\b(operations|ops|logistics|supply chain)\b/.test(title)) {
      return 'operations';
    }
    if (/\b(hr|people|talent|recruiter|recruiting|human resources)\b/.test(title)) {
      return 'hr';
    }
    if (/\b(legal|counsel|attorney|compliance)\b/.test(title)) {
      return 'legal';
    }
    return 'general';
  }
}
