import { useMutation, useQueryClient } from '@tanstack/react-query';

import { archiveContactService } from '@/services/contacts/contacts-service';

export const useContactArchiveApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveContactService,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['contacts-list'] }),
  });
};
