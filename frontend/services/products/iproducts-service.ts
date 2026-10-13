export interface ProductType {
  id: number;
  organizationId: number;
  name: string;
  sku: string;
  description?: string;
  unitPrice: number;
  currency: string;
  isActive: boolean;
  category?: string;
  taxRate?: number;
  createdBy?: number;
  createdAt: string;
  updatedAt: string;
  creator?: {
    id: number;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

export interface ProductsListRequestType {
  search?: string;
  category?: string;
  isActive?: boolean;
  take?: number;
  skip?: number;
}

export interface ProductsListResponseType {
  data: ProductType[];
  total: number;
  take: number;
  skip: number;
}

export interface CreateProductRequestType {
  name: string;
  sku: string;
  description?: string;
  unitPrice: number;
  currency?: string;
  isActive?: boolean;
  category?: string;
  taxRate?: number;
}

export interface UpdateProductRequestType {
  id: number;
  name?: string;
  sku?: string;
  description?: string;
  unitPrice?: number;
  currency?: string;
  isActive?: boolean;
  category?: string;
  taxRate?: number;
}
