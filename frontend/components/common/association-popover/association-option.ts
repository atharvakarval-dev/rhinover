import { AssociationType } from '@/constants/tasks';

export interface AssociationOption {
  id: number;
  type: AssociationType;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  associationId?: number;
}
