import { useMutation, useQueryClient } from '@tanstack/react-query';

import { archiveDealService } from '@/services/deals/deals-service';

export const useDealArchiveApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveDealService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kanban-stage-deals'] });
      queryClient.invalidateQueries({ queryKey: ['deals-list'] });
      queryClient.invalidateQueries({ queryKey: ['deal-detail'] });
    },
  });
};
