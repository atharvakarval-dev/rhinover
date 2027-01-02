import { PHONE } from "@/lib/input-patterns";
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/constants/routes';
import { useRegisterApi } from '@/hooks/http-api/auth/useRegisterApi';
import { setAuthToken } from '@/store/local-storage';
import { toastMessage } from '@/utils/toast-message';

const registerSchema = z.object({
  firstName: z.string().min(1, 'First Name is required'),
  lastName: z.string().min(1, 'Last Name is required'),
  email: z.string().email('Invalid email'),
  mobileNumber: z.string().trim().regex(PHONE, "Enter 7–15 phone digits"),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const useRegisterForm = () => {
  const router = useRouter();

  const { mutate: handleRegister, isPending } = useRegisterApi((response) => {
    if (response.token) {
      setAuthToken(response.token);
      toastMessage.success('Account created! Welcome to Rhinover.');
      router.replace(ROUTES.DEALS.url);
      return;
    }
    toastMessage.success('Account created! You can sign in now.');
    router.replace(ROUTES.LOGIN.url);
  });

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      mobileNumber: '',
      password: '',
    },
  });

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    handleRegister(values);
  };

  return { form, onSubmit, isPending };
};