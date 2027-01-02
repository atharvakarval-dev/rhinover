import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { archiveDealService, restoreDealService } from '@/services/deals/deals-service';
import { refreshCrm } from '../refresh-crm';

export const useRestoreDealApi = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: restoreDealService,
    onSuccess: () => refreshCrm(client, 'kanban-stage-deals', 'deals-list', 'deal-detail'),
  });
};

export const useDealArchiveApi = () => {
  const client = useQueryClient();
  const restore = useRestoreDealApi();
  return useMutation({
    mutationFn: archiveDealService,
    onSuccess: async (_, id) => {
      toast('Deal archived', {
        duration: 10000,
        action: { label: 'Undo', onClick: () => restore.mutate(id) },
      });
      await refreshCrm(client, 'kanban-stage-deals', 'deals-list', 'deal-detail');
    },
  });
};
