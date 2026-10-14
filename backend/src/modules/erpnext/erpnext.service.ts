import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { ErpnextSettings } from './entities/erpnext-settings.entity';
import { ErpnextSyncLog } from './entities/erpnext-sync-log.entity';
import { ErpnextClientService } from './erpnext-client.service';
import { Product } from '../products/entities/product.entity';
import { Deal } from '../deals/entities/deal.entity';
import { UpdateErpnextSettingsDto } from './dto/update-erpnext-settings.dto';
import { ExportDealToQuotationDto, ExportDealToInvoiceDto } from './dto/export-deal.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';

@Injectable()
export class ErpnextService {
  private readonly logger = new Logger(ErpnextService.name);

  constructor(
    @InjectRepository(ErpnextSettings)
    private readonly settingsRepo: Repository<ErpnextSettings>,
    @InjectRepository(ErpnextSyncLog)
    private readonly syncLogRepo: Repository<ErpnextSyncLog>,
    @InjectRepository(Product)
    private readonly productRepo: Repository<Product>,
    @InjectRepository(Deal)
    private readonly dealRepo: Repository<Deal>,
    private readonly clientService: ErpnextClientService,
    private readonly cls: ClsService,
  ) {}

  async getSettings(organizationId: number): Promise<ErpnextSettings> {
    let settings = await this.settingsRepo.findOne({
      where: { organizationId },
    });

    if (!settings) {
      settings = this.settingsRepo.create({
        organizationId,
        enabled: false,
        status: 'DISCONNECTED',
        customerGroup: 'Commercial',
        defaultPriceList: 'Standard Selling',
        syncProducts: false,
        autoCreateCustomerOnWon: true,
      });
      await this.settingsRepo.save(settings);
    }

    return settings;
  }

  async updateSettings(
    organizationId: number,
    dto: UpdateErpnextSettingsDto,
  ): Promise<ErpnextSettings> {
    const settings = await this.getSettings(organizationId);

    Object.assign(settings, dto);

    // If site credentials are changed, reset connection status to DISCONNECTED
    if (dto.erpnextSiteUrl !== undefined || dto.apiKey !== undefined || dto.apiSecret !== undefined) {
      settings.status = 'DISCONNECTED';
      settings.lastErrorMessage = null;
    }

    return await this.settingsRepo.save(settings);
  }

  async testConnection(organizationId: number): Promise<{ success: boolean; user?: string; error?: string }> {
    const settings = await this.getSettings(organizationId);

    if (!settings.erpnextSiteUrl || !settings.apiKey || !settings.apiSecret) {
      throw new BadRequestException('ERPNext site URL, API Key, and API Secret must be configured first');
    }

    const result = await this.clientService.testConnection(
      settings.erpnextSiteUrl,
      settings.apiKey,
      settings.apiSecret,
    );

    if (result.success) {
      settings.status = 'CONNECTED';
      settings.lastErrorMessage = null;
    } else {
      settings.status = 'ERROR';
      settings.lastErrorMessage = result.error || 'Connection failed';
    }

    await this.settingsRepo.save(settings);
    return result;
  }

  async getCompanies(organizationId: number) {
    const settings = await this.getSettings(organizationId);
    if (!settings.erpnextSiteUrl || !settings.apiKey || !settings.apiSecret) {
      return [];
    }

    return await this.clientService.getCompanies(
      settings.erpnextSiteUrl,
      settings.apiKey,
      settings.apiSecret,
    );
  }

  async syncProductsFromERPNext(organizationId: number): Promise<{
    synced: number;
    created: number;
    updated: number;
    items: Array<{ sku: string; name: string }>;
  }> {
    const settings = await this.getSettings(organizationId);
    if (!settings.erpnextSiteUrl || !settings.apiKey || !settings.apiSecret) {
      throw new BadRequestException('ERPNext credentials are not configured');
    }

    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const userId = currentUser?.id ?? null;

    let items: any[] = [];
    try {
      items = await this.clientService.getItems(
        settings.erpnextSiteUrl,
        settings.apiKey,
        settings.apiSecret,
        100,
      );
    } catch (err: any) {
      await this.logSync({
        organizationId,
        direction: 'INBOUND',
        entityType: 'ITEM',
        status: 'FAILED',
        errorMessage: err.message,
      });
      throw err;
    }

    let created = 0;
    let updated = 0;
    const processedItems: Array<{ sku: string; name: string }> = [];

    for (const item of items) {
      const itemCode = item.item_code || item.name;
      let product = await this.productRepo.findOne({
        where: [
          { organizationId, erpnextItemCode: itemCode },
          { organizationId, sku: itemCode },
        ],
      });

      const rate = typeof item.standard_rate === 'number' ? item.standard_rate : 0;

      if (!product) {
        product = this.productRepo.create({
          organizationId,
          name: item.item_name || itemCode,
          sku: itemCode,
          description: item.description || null,
          unitPrice: rate,
          currency: 'USD',
          category: item.item_group || 'General',
          isActive: true,
          erpnextItemCode: itemCode,
          createdBy: userId,
        } as Partial<Product>);
        created++;
      } else {
        product.name = item.item_name || product.name;
        product.description = item.description || product.description;
        product.unitPrice = rate > 0 ? rate : product.unitPrice;
        product.category = item.item_group || product.category;
        product.erpnextItemCode = itemCode;
        updated++;
      }

      await this.productRepo.save(product);
      processedItems.push({ sku: product.sku, name: product.name });
    }

    settings.lastSyncAt = new Date();
    await this.settingsRepo.save(settings);

    await this.logSync({
      organizationId,
      direction: 'INBOUND',
      entityType: 'ITEM',
      status: 'SUCCESS',
      payload: { count: items.length },
      response: { created, updated, total: items.length },
    });

    return {
      synced: items.length,
      created,
      updated,
      items: processedItems,
    };
  }

  async exportDealToQuotation(
    organizationId: number,
    dealId: number,
    dto: ExportDealToQuotationDto,
  ): Promise<{ quotationName: string; quotationUrl: string }> {
    const settings = await this.getSettings(organizationId);
    if (!settings.erpnextSiteUrl || !settings.apiKey || !settings.apiSecret) {
      throw new BadRequestException('ERPNext is not configured');
    }

    const deal = await this.dealRepo.findOne({
      where: { id: dealId, organizationId },
      relations: ['dealItems', 'dealCompanies', 'dealCompanies.company', 'dealContacts', 'dealContacts.contact'],
    });

    if (!deal) {
      throw new NotFoundException(`Deal #${dealId} not found`);
    }

    // Determine party name
    let partyName = dto.partyName;
    if (!partyName) {
      if (deal.dealCompanies?.length > 0 && deal.dealCompanies[0]?.company?.name) {
        partyName = deal.dealCompanies[0].company.name;
      } else if (deal.dealContacts?.length > 0 && deal.dealContacts[0]?.contact) {
        const c = deal.dealContacts[0].contact;
        partyName = [c.firstName, c.lastName].filter(Boolean).join(' ') || deal.name;
      } else {
        partyName = deal.name;
      }
    }

    // Build items payload
    const quotationItems = (deal.dealItems && deal.dealItems.length > 0)
      ? deal.dealItems.map((item) => ({
          item_code: item.name,
          item_name: item.name,
          description: item.description || undefined,
          qty: Number(item.quantity) || 1,
          rate: Number(item.unitPrice) || 0,
          amount: Number(item.amount) || (Number(item.quantity) * Number(item.unitPrice)),
        }))
      : [
          {
            item_name: deal.name,
            qty: 1,
            rate: Number(deal.amount) || 0,
            amount: Number(deal.amount) || 0,
          },
        ];

    const today = new Date().toISOString().split('T')[0];
    const quotationPayload = {
      quotation_to: dto.quotationTo || ('Customer' as const),
      party_name: partyName || deal.name,
      company: settings.company || '',
      transaction_date: today,
      valid_till: dto.validTill || undefined,
      currency: deal.currency || 'USD',
      items: quotationItems,
    };

    try {
      const quotationDoc = await this.clientService.createQuotation(
        settings.erpnextSiteUrl,
        settings.apiKey,
        settings.apiSecret,
        quotationPayload,
      );

      const quotationName = quotationDoc.name;
      deal.erpnextQuotationId = quotationName;
      await this.dealRepo.save(deal);

      await this.logSync({
        organizationId,
        direction: 'OUTBOUND',
        entityType: 'QUOTATION',
        recordId: dealId,
        remoteDocname: quotationName,
        status: 'SUCCESS',
        payload: quotationPayload,
        response: quotationDoc,
      });

      const cleanSite = settings.erpnextSiteUrl.replace(/\/+$/, '');
      const quotationUrl = `${cleanSite}/app/quotation/${encodeURIComponent(quotationName)}`;

      return { quotationName, quotationUrl };
    } catch (err: any) {
      await this.logSync({
        organizationId,
        direction: 'OUTBOUND',
        entityType: 'QUOTATION',
        recordId: dealId,
        status: 'FAILED',
        payload: quotationPayload,
        errorMessage: err.message,
      });
      throw new BadRequestException(err.message);
    }
  }

  async exportDealToSalesInvoice(
    organizationId: number,
    dealId: number,
    dto: ExportDealToInvoiceDto,
  ): Promise<{ invoiceName: string; invoiceUrl: string }> {
    const settings = await this.getSettings(organizationId);
    if (!settings.erpnextSiteUrl || !settings.apiKey || !settings.apiSecret) {
      throw new BadRequestException('ERPNext is not configured');
    }

    const deal = await this.dealRepo.findOne({
      where: { id: dealId, organizationId },
      relations: ['dealItems', 'dealCompanies', 'dealCompanies.company', 'dealContacts', 'dealContacts.contact'],
    });

    if (!deal) {
      throw new NotFoundException(`Deal #${dealId} not found`);
    }

    let customerName = dto.customerName;
    if (!customerName) {
      if (deal.dealCompanies?.length > 0 && deal.dealCompanies[0]?.company?.name) {
        customerName = deal.dealCompanies[0].company.name;
      } else if (deal.dealContacts?.length > 0 && deal.dealContacts[0]?.contact) {
        const c = deal.dealContacts[0].contact;
        customerName = [c.firstName, c.lastName].filter(Boolean).join(' ') || deal.name;
      } else {
        customerName = deal.name;
      }
    }

    // Ensure Customer exists or create
    try {
      await this.clientService.createCustomer(
        settings.erpnextSiteUrl,
        settings.apiKey,
        settings.apiSecret,
        {
          customer_name: customerName,
          customer_type: 'Company',
          customer_group: settings.customerGroup || 'Commercial',
          territory: 'All Territories',
        },
      );
    } catch {
      // Customer may already exist in ERPNext, safe to proceed
    }

    const today = new Date().toISOString().split('T')[0];
    const invoiceItems = (deal.dealItems && deal.dealItems.length > 0)
      ? deal.dealItems.map((item) => ({
          item_code: item.name,
          item_name: item.name,
          description: item.description || undefined,
          qty: Number(item.quantity) || 1,
          rate: Number(item.unitPrice) || 0,
        }))
      : [
          {
            item_name: deal.name,
            qty: 1,
            rate: Number(deal.amount) || 0,
          },
        ];

    const invoicePayload = {
      customer: customerName,
      company: settings.company || '',
      posting_date: today,
      due_date: dto.dueDate || today,
      currency: deal.currency || 'USD',
      items: invoiceItems,
    };

    try {
      const invoiceDoc = await this.clientService.createSalesInvoice(
        settings.erpnextSiteUrl,
        settings.apiKey,
        settings.apiSecret,
        invoicePayload,
      );

      const invoiceName = invoiceDoc.name;
      deal.erpnextInvoiceId = invoiceName;
      deal.erpnextCustomerId = customerName;
      await this.dealRepo.save(deal);

      await this.logSync({
        organizationId,
        direction: 'OUTBOUND',
        entityType: 'SALES_INVOICE',
        recordId: dealId,
        remoteDocname: invoiceName,
        status: 'SUCCESS',
        payload: invoicePayload,
        response: invoiceDoc,
      });

      const cleanSite = settings.erpnextSiteUrl.replace(/\/+$/, '');
      const invoiceUrl = `${cleanSite}/app/sales-invoice/${encodeURIComponent(invoiceName)}`;

      return { invoiceName, invoiceUrl };
    } catch (err: any) {
      await this.logSync({
        organizationId,
        direction: 'OUTBOUND',
        entityType: 'SALES_INVOICE',
        recordId: dealId,
        status: 'FAILED',
        payload: invoicePayload,
        errorMessage: err.message,
      });
      throw new BadRequestException(err.message);
    }
  }

  async getSyncLogs(organizationId: number, limit: number = 30): Promise<ErpnextSyncLog[]> {
    return await this.syncLogRepo.find({
      where: { organizationId },
      order: { createdAt: 'DESC' },
      take: Math.min(limit, 100),
    });
  }

  async handleWebhook(payload: Record<string, any>): Promise<{ received: boolean; action?: string }> {
    this.logger.log(`Received ERPNext webhook event: ${JSON.stringify(payload)}`);
    return { received: true, action: 'processed' };
  }

  private async logSync(params: {
    organizationId: number;
    direction: 'OUTBOUND' | 'INBOUND';
    entityType: 'CUSTOMER' | 'ITEM' | 'QUOTATION' | 'SALES_INVOICE';
    recordId?: number | null;
    remoteDocname?: string | null;
    status: 'SUCCESS' | 'FAILED' | 'PENDING';
    payload?: Record<string, any>;
    response?: Record<string, any>;
    errorMessage?: string | null;
  }) {
    try {
      const log = this.syncLogRepo.create({
        organizationId: params.organizationId,
        direction: params.direction,
        entityType: params.entityType,
        recordId: params.recordId ?? null,
        remoteDocname: params.remoteDocname ?? null,
        status: params.status,
        payload: params.payload ?? null,
        response: params.response ?? null,
        errorMessage: params.errorMessage ?? null,
      });
      await this.syncLogRepo.save(log);
    } catch (err) {
      this.logger.error('Failed to write ERPNext sync log', err);
    }
  }
}
