import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLoginApi } from '@/hooks/http-api/auth/useLoginApi';
import { ROUTES } from '@/constants/routes';
import { setAuthToken } from '@/store/local-storage';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const useLoginForm = () => {
  const router = useRouter();

  const {mutate: handleLogin, isPending} = useLoginApi((response) => {
    if (response.token) {
      // Store token in localStorage
      setAuthToken(response.token);
      
      router.replace(ROUTES.DEALS.url);
    }
  });

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      password: '',
      email: '',
    },
  });

  const onSubmit = (values: z.infer<typeof loginSchema>) => {
    handleLogin(values);
  }

  return { form, onSubmit, isPending };
}