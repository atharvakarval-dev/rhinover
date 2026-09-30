export interface KanbanDeal {
  id: string;
  title: string;
  company: string;
  amount: number;
  closeDate: Date | '';
  lastActivity: string;
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'pending' | 'completed';
  logo?: string;
}

export interface KanbanColumnType {
  id: string;
  title: string;
  deals: KanbanDeal[];
  totalAmount: number;
  color: string;
}

export interface IDealByPipeline {
  id: number;
  name: string;
  pipelineId: number;
  pipelineStageId: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW' | 'DEFAULT';
  syncOperation?: 'C' | 'U' | 'D'; // Assuming C for Create, U for Update, D for Delete
  syncVersion?: number;
  sequenceKey: string;
  closeDate?: string; // YYYY-MM-DD format
  amount?: string; // Stored as string, consider converting to number if used for calculations
  companyId?: number;
  organizationId?: number;
  ownerId?: number;
  createdAt?: string;
  modifiedAt?: string | null;
  createdBy?: string | null;
  modifiedBy?: string | null;
}

export interface KanbanColumnType {
  id: string;
  name: string;
  deal:  IDealByPipeline[] | null;
  sequence_no: string | number;
}

export interface KanbanData {
  columns: KanbanColumnType[];
  loading: boolean;
}

export interface CreateDealFormData {
  title: string;
  company: string;
  amount: number;
  closeDate: Date | '';
  priority: 'high' | 'medium' | 'low';
  columnId: string;
}
