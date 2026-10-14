import { Injectable, Logger } from '@nestjs/common';

export interface FrappeResponse<T = any> {
  data?: T;
  message?: any;
}

export interface ERPNextCompany {
  name: string;
  company_name: string;
  default_currency?: string;
}

export interface ERPNextItem {
  name: string;
  item_code: string;
  item_name: string;
  description?: string;
  standard_rate?: number;
  stock_uom?: string;
  item_group?: string;
}

export interface ERPNextCustomerPayload {
  customer_name: string;
  customer_type?: 'Company' | 'Individual';
  customer_group?: string;
  territory?: string;
  email_id?: string;
  mobile_no?: string;
}

export interface ERPNextQuotationItemPayload {
  item_code?: string;
  item_name: string;
  description?: string;
  qty: number;
  rate: number;
  amount?: number;
}

export interface ERPNextQuotationPayload {
  quotation_to: 'Customer' | 'Lead';
  party_name: string;
  company: string;
  transaction_date: string;
  valid_till?: string;
  currency?: string;
  items: ERPNextQuotationItemPayload[];
}

export interface ERPNextSalesInvoicePayload {
  customer: string;
  company: string;
  posting_date: string;
  due_date?: string;
  currency?: string;
  items: Array<{
    item_code?: string;
    item_name?: string;
    description?: string;
    qty: number;
    rate: number;
  }>;
}

@Injectable()
export class ErpnextClientService {
  private readonly logger = new Logger(ErpnextClientService.name);

  private normalizeUrl(url: string): string {
    return url.replace(/\/+$/, '');
  }

  private getAuthHeaders(apiKey: string, apiSecret: string): Record<string, string> {
    return {
      'Authorization': `token ${apiKey}:${apiSecret}`,
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    };
  }

  async testConnection(siteUrl: string, apiKey: string, apiSecret: string): Promise<{ success: boolean; user?: string; error?: string }> {
    try {
      const cleanUrl = this.normalizeUrl(siteUrl);
      const res = await fetch(`${cleanUrl}/api/method/frappe.auth.get_logged_user`, {
        method: 'GET',
        headers: this.getAuthHeaders(apiKey, apiSecret),
      });

      if (!res.ok) {
        const errorText = await res.text();
        return { success: false, error: `HTTP ${res.status}: ${errorText}` };
      }

      const data = await res.json() as FrappeResponse<string>;
      return { success: true, user: data.message };
    } catch (err: any) {
      return { success: false, error: err.message || 'Connection failed' };
    }
  }

  async getCompanies(siteUrl: string, apiKey: string, apiSecret: string): Promise<ERPNextCompany[]> {
    const cleanUrl = this.normalizeUrl(siteUrl);
    const fields = encodeURIComponent(JSON.stringify(['name', 'company_name', 'default_currency']));
    const res = await fetch(`${cleanUrl}/api/resource/Company?fields=${fields}&limit_page_length=50`, {
      method: 'GET',
      headers: this.getAuthHeaders(apiKey, apiSecret),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Failed to fetch companies: ${err}`);
    }

    const json = await res.json() as FrappeResponse<ERPNextCompany[]>;
    return json.data || [];
  }

  async getItems(siteUrl: string, apiKey: string, apiSecret: string, limit: number = 100): Promise<ERPNextItem[]> {
    const cleanUrl = this.normalizeUrl(siteUrl);
    const fields = encodeURIComponent(
      JSON.stringify(['name', 'item_code', 'item_name', 'description', 'standard_rate', 'stock_uom', 'item_group'])
    );
    const res = await fetch(`${cleanUrl}/api/resource/Item?fields=${fields}&limit_page_length=${limit}&order_by=modified desc`, {
      method: 'GET',
      headers: this.getAuthHeaders(apiKey, apiSecret),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Failed to fetch items: ${err}`);
    }

    const json = await res.json() as FrappeResponse<ERPNextItem[]>;
    return json.data || [];
  }

  async createCustomer(siteUrl: string, apiKey: string, apiSecret: string, payload: ERPNextCustomerPayload): Promise<any> {
    const cleanUrl = this.normalizeUrl(siteUrl);
    const res = await fetch(`${cleanUrl}/api/resource/Customer`, {
      method: 'POST',
      headers: this.getAuthHeaders(apiKey, apiSecret),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Failed to create Customer in ERPNext: ${err}`);
    }

    const json = await res.json() as FrappeResponse;
    return json.data;
  }

  async createQuotation(siteUrl: string, apiKey: string, apiSecret: string, payload: ERPNextQuotationPayload): Promise<any> {
    const cleanUrl = this.normalizeUrl(siteUrl);
    const res = await fetch(`${cleanUrl}/api/resource/Quotation`, {
      method: 'POST',
      headers: this.getAuthHeaders(apiKey, apiSecret),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Failed to create Quotation in ERPNext: ${err}`);
    }

    const json = await res.json() as FrappeResponse;
    return json.data;
  }

  async createSalesInvoice(siteUrl: string, apiKey: string, apiSecret: string, payload: ERPNextSalesInvoicePayload): Promise<any> {
    const cleanUrl = this.normalizeUrl(siteUrl);
    const res = await fetch(`${cleanUrl}/api/resource/Sales Invoice`, {
      method: 'POST',
      headers: this.getAuthHeaders(apiKey, apiSecret),
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Failed to create Sales Invoice in ERPNext: ${err}`);
    }

    const json = await res.json() as FrappeResponse;
    return json.data;
  }

  async getDoc(siteUrl: string, apiKey: string, apiSecret: string, doctype: string, docname: string): Promise<any> {
    const cleanUrl = this.normalizeUrl(siteUrl);
    const res = await fetch(`${cleanUrl}/api/resource/${encodeURIComponent(doctype)}/${encodeURIComponent(docname)}`, {
      method: 'GET',
      headers: this.getAuthHeaders(apiKey, apiSecret),
    });

    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Failed to get document ${doctype}/${docname}: ${err}`);
    }

    const json = await res.json() as FrappeResponse;
    return json.data;
  }
}
