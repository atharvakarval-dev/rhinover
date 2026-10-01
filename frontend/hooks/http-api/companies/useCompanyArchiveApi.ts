import { useMutation, useQueryClient } from '@tanstack/react-query';

import { archiveCompanyService } from '@/services/companies/companies-service';

export const useCompanyArchiveApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveCompanyService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['companies-list'] }),
  });
};
