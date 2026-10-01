import { useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { useCurrentUserDetailsApi } from '@/hooks/http-api/users/useCurrentUserDetailsFetchApi';
import { useUserUpdateApi } from '@/hooks/http-api/users/useUserUpdateApi';

const integrationsSchema = z.object({
    calendlyPat: z.string().optional(),
});

export const useIntegrationsForm = () => {
  const { data: currentUser, isLoading: isFetching } = useCurrentUserDetailsApi();
  const { mutate: updateUser, isPending: isUpdating } = useUserUpdateApi(() => {
      toast.success('Integrations updated successfully');
  });

  const form = useForm<z.infer<typeof integrationsSchema>>({
    resolver: zodResolver(integrationsSchema),
    defaultValues: {
      calendlyPat: '',
    },
  });

  useEffect(() => {
    if (currentUser) {
      form.reset({
        calendlyPat: currentUser.calendlyPat || '',
      });
    }
  }, [currentUser, form]);

  const onSubmit = async (values: z.infer<typeof integrationsSchema>) => {
    if (!currentUser) {return;}
    updateUser({
      id: currentUser.id,
      calendlyPat: values.calendlyPat,
    });
  };

  return { form, onSubmit, isFetching, isUpdating };
};
