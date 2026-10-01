import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import {
  AssociationObjectType,
  CreateRecordAssociationRequestType,
  CreateRecordAssociationResponseType,
  ListRecordAssociationsResponseType,
  RemoveRecordAssociationResponseType,
} from './iassociations-service';

export const createRecordAssociationService = (
  body: CreateRecordAssociationRequestType,
): Promise<CreateRecordAssociationResponseType> =>
  handleRequest('post', apiEndpoints.associations, body);

export const listRecordAssociationsService = (
  recordType: AssociationObjectType,
  recordId: number,
): Promise<ListRecordAssociationsResponseType> =>
  handleRequest('get', `${apiEndpoints.associations}/${recordType}/${recordId}`);

export const removeRecordAssociationService = (
  id: number,
): Promise<RemoveRecordAssociationResponseType> =>
  handleRequest('delete', `${apiEndpoints.associations}/${id}`);
