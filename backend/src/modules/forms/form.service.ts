import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import * as crypto from 'crypto';
import { Form } from './entities/form.entity';
import { FormField } from './entities/form-field.entity';
import { FormSubmission } from './entities/form-submission.entity';
import { Lead } from '../leads/entities/lead.entity';
import { LeadStatus, LeadTemperature } from '../leads/enums/lead-status.enum';
import {
  FormFieldType,
  FormLogoPlacement,
  FormStatus,
} from './enums/form.enum';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import {
  CreateFormDto,
  FormFieldInputDto,
  ListFormsQueryDto,
  SubmitFormDto,
  UpdateFormDto,
} from './dto/form.dto';

@Injectable()
export class FormService {
  constructor(
    private readonly cls: ClsService,
    @InjectRepository(Form)
    private readonly formRepository: Repository<Form>,
    @InjectRepository(FormField)
    private readonly fieldRepository: Repository<FormField>,
    @InjectRepository(FormSubmission)
    private readonly submissionRepository: Repository<FormSubmission>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
  ) {}

  private getCurrentOrgId(): number {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!currentUser?.organizationId) {
      throw new BadRequestException('Organization context is required');
    }
    return currentUser.organizationId;
  }

  private generateSlug(title: string): string {
    const base = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'form';
    const suffix = crypto.randomBytes(3).toString('hex');
    return `${base}-${suffix}`;
  }

  private normalizeHex(color?: string, fallback = '#ffffff'): string {
    if (!color) return fallback;
    const trimmed = color.trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return trimmed;
    return fallback;
  }

  private mapFields(formId: number, inputs: FormFieldInputDto[]): FormField[] {
    return inputs.map((input, idx) =>
      this.fieldRepository.create({
        formId,
        type: input.type,
        label: input.label.trim(),
        placeholder: input.placeholder?.trim() || null,
        required: Boolean(input.required),
        options:
          input.type === FormFieldType.DROPDOWN
            ? (input.options || []).map((o) => o.trim()).filter(Boolean)
            : null,
        sequenceNo: input.sequenceNo ?? idx,
      }),
    );
  }

  async list(query: ListFormsQueryDto) {
    const orgId = this.getCurrentOrgId();
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

    const qb = this.formRepository
      .createQueryBuilder('form')
      .leftJoinAndSelect('form.fields', 'fields')
      .where('form.organizationId = :orgId', { orgId })
      .andWhere('form.deletedAt IS NULL');

    if (query.status) {
      qb.andWhere('form.status = :status', { status: query.status });
    }
    if (query.search?.trim()) {
      const search = `%${query.search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(form.title) LIKE :search OR LOWER(COALESCE(form.description, \'\')) LIKE :search)',
        { search },
      );
    }

    qb.orderBy('form.createdAt', 'DESC')
      .addOrderBy('fields.sequenceNo', 'ASC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      items,
      meta: { total, page, limit, totalPages },
    };
  }

  async getOne(id: number): Promise<Form> {
    const orgId = this.getCurrentOrgId();
    const form = await this.formRepository.findOne({
      where: { id, organizationId: orgId },
      relations: ['fields'],
      order: { fields: { sequenceNo: 'ASC' } },
    });
    if (!form) {
      throw new NotFoundException(`Form #${id} not found`);
    }
    return form;
  }

  async create(dto: CreateFormDto): Promise<Form> {
    const orgId = this.getCurrentOrgId();
    const slug = this.generateSlug(dto.title);

    const form = this.formRepository.create({
      title: dto.title.trim(),
      description: dto.description?.trim() || null,
      slug,
      status: dto.status ?? FormStatus.DRAFT,
      brandColor: this.normalizeHex(dto.brandColor, '#032125'),
      brandForegroundColor: this.normalizeHex(
        dto.brandForegroundColor,
        '#ffffff',
      ),
      backgroundColor: this.normalizeHex(dto.backgroundColor, '#ffffff'),
      logoUrl: dto.logoUrl?.trim() || null,
      logoPlacement: dto.logoPlacement ?? FormLogoPlacement.AUTO,
      logoMeta: dto.logoMeta ?? null,
      createLeadOnSubmit: dto.createLeadOnSubmit ?? true,
      organizationId: orgId,
    });

    const saved = await this.formRepository.save(form);
    const fields = this.mapFields(saved.id, dto.fields);
    await this.fieldRepository.save(fields);
    return this.getOne(saved.id);
  }

  async update(id: number, dto: UpdateFormDto): Promise<Form> {
    const orgId = this.getCurrentOrgId();
    const form = await this.formRepository.findOne({
      where: { id, organizationId: orgId },
    });
    if (!form) {
      throw new NotFoundException(`Form #${id} not found`);
    }

    if (dto.title !== undefined) form.title = dto.title.trim();
    if (dto.description !== undefined) {
      form.description = dto.description?.trim() || null;
    }
    if (dto.status !== undefined) form.status = dto.status;
    if (dto.brandColor !== undefined) {
      form.brandColor = this.normalizeHex(dto.brandColor, form.brandColor);
    }
    if (dto.brandForegroundColor !== undefined) {
      form.brandForegroundColor = this.normalizeHex(
        dto.brandForegroundColor,
        form.brandForegroundColor,
      );
    }
    if (dto.backgroundColor !== undefined) {
      form.backgroundColor = this.normalizeHex(
        dto.backgroundColor,
        form.backgroundColor,
      );
    }
    if (dto.logoUrl !== undefined) {
      form.logoUrl = dto.logoUrl?.trim() || null;
    }
    if (dto.logoPlacement !== undefined) form.logoPlacement = dto.logoPlacement;
    if (dto.logoMeta !== undefined) form.logoMeta = dto.logoMeta;
    if (dto.createLeadOnSubmit !== undefined) {
      form.createLeadOnSubmit = dto.createLeadOnSubmit;
    }

    await this.formRepository.save(form);

    if (dto.fields !== undefined) {
      if (dto.fields.length === 0) {
        throw new BadRequestException('A form must contain at least one field');
      }
      await this.fieldRepository.delete({ formId: form.id });
      const newFields = this.mapFields(form.id, dto.fields);
      await this.fieldRepository.save(newFields);
    }

    return this.getOne(form.id);
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const orgId = this.getCurrentOrgId();
    const form = await this.formRepository.findOne({
      where: { id, organizationId: orgId },
    });
    if (!form) {
      throw new NotFoundException(`Form #${id} not found`);
    }
    await this.formRepository.softRemove(form);
    return { deleted: true, id };
  }

  async getSubmissions(id: number, page = 1, limit = 20) {
    const orgId = this.getCurrentOrgId();
    const form = await this.formRepository.findOne({
      where: { id, organizationId: orgId },
    });
    if (!form) {
      throw new NotFoundException(`Form #${id} not found`);
    }

    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    const [items, total] = await this.submissionRepository.findAndCount({
      where: { formId: id, organizationId: orgId },
      order: { createdAt: 'DESC' },
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
    });

    return {
      items,
      meta: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: total === 0 ? 0 : Math.ceil(total / safeLimit),
      },
    };
  }

  async getPublicForm(slug: string): Promise<Form> {
    const form = await this.formRepository.findOne({
      where: { slug, status: FormStatus.PUBLISHED },
      relations: ['fields'],
      order: { fields: { sequenceNo: 'ASC' } },
    });
    if (!form) {
      throw new NotFoundException('Published form not found');
    }
    return form;
  }

  async submitPublicForm(
    slug: string,
    dto: SubmitFormDto,
    sourceIp?: string,
    userAgent?: string,
  ) {
    const form = await this.getPublicForm(slug);
    const submitted = dto.data || {};

    for (const field of form.fields || []) {
      const val = submitted[field.label];
      if (field.required && (val === undefined || val === null || String(val).trim() === '')) {
        throw new BadRequestException(`Field "${field.label}" is required`);
      }
    }

    let createdLeadId: number | null = null;
    if (form.createLeadOnSubmit) {
      const emailField = form.fields.find((f) => f.type === FormFieldType.EMAIL);
      const phoneField = form.fields.find((f) => f.type === FormFieldType.PHONE);
      const nameField = form.fields.find(
        (f) =>
          f.type === FormFieldType.SHORT_TEXT &&
          /name/i.test(f.label),
      );
      const companyField = form.fields.find(
        (f) =>
          f.type === FormFieldType.SHORT_TEXT &&
          /company|org|business/i.test(f.label),
      );

      const rawName = nameField ? String(submitted[nameField.label] || '').trim() : '';
      const rawEmail = emailField ? String(submitted[emailField.label] || '').trim() : '';
      const rawPhone = phoneField ? String(submitted[phoneField.label] || '').trim() : '';
      const rawCompany = companyField ? String(submitted[companyField.label] || '').trim() : '';

      const [firstName, ...rest] = rawName.split(/\s+/).filter(Boolean);
      const lead = this.leadRepository.create({
        leadName: rawName || rawEmail || `${form.title} Submission`,
        firstName: firstName || null,
        lastName: rest.join(' ') || null,
        email: rawEmail || null,
        phone: rawPhone || null,
        companyName: rawCompany || null,
        source: `Form: ${form.title}`,
        status: LeadStatus.NEW,
        leadTemperature: LeadTemperature.WARM,
        organizationId: form.organizationId,
      } as Partial<Lead>);

      const savedLead = await this.leadRepository.save(lead);
      createdLeadId = savedLead.id;
    }

    const submission = this.submissionRepository.create({
      formId: form.id,
      organizationId: form.organizationId,
      data: submitted,
      leadId: createdLeadId,
      sourceIp: sourceIp || null,
      userAgent: userAgent || null,
    });
    const saved = await this.submissionRepository.save(submission);

    await this.formRepository.increment({ id: form.id }, 'submissionCount', 1);

    return {
      success: true,
      submissionId: saved.id,
      leadId: createdLeadId,
    };
  }
}
