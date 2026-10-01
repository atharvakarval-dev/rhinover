import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createRecordAssociationService,
  listRecordAssociationsService,
  removeRecordAssociationService,
} from '@/services/associations/associations-service';
import {
  AssociationObjectType,
  CreateRecordAssociationRequestType,
} from '@/services/associations/iassociations-service';

export const useRecordAssociationsApi = (
  recordType: AssociationObjectType,
  recordId: number,
) =>
  useQuery({
    queryKey: ['record-associations', recordType, recordId],
    queryFn: () => listRecordAssociationsService(recordType, recordId),
    enabled: recordId > 0,
  });

export const useCreateRecordAssociationApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateRecordAssociationRequestType) =>
      createRecordAssociationService(body),
    onSuccess: (_result, body) =>
      queryClient.invalidateQueries({
        queryKey: ['record-associations', body.recordType, body.recordId],
      }),
  });
};

export const useRemoveRecordAssociationApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => removeRecordAssociationService(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['record-associations'] }),
  });
};
