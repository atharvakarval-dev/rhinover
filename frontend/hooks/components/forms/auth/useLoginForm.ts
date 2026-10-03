import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/constants/routes';
import { useLoginApi } from '@/hooks/http-api/auth/useLoginApi';
import { useEmailVerificationApi } from '@/hooks/http-api/auth/useEmailVerificationApi';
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
  }, (error) => {
    if (error.message.includes('verify your email')) {
      router.replace(`${ROUTES.VERIFY_EMAIL.url}?email=${encodeURIComponent(form.getValues('email'))}`);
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