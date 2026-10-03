import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { useRegisterApi } from '@/hooks/http-api/auth/useRegisterApi';

const registerSchema = z.object({
    firstName: z.string().min(1, 'First Name is required'),
    lastName: z.string().min(1, 'Last Name is required'),
    email: z.string().email('Invalid email'),
    mobileNumber: z.string().min(1, 'Phone number is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
});

import { useRouter } from 'next/navigation';

import { ROUTES } from '@/constants/routes';

export const useRegisterForm = () => {
  const router = useRouter();

  const { mutate: handleRegister, isPending } = useRegisterApi(() => {
    const email = form.getValues('email');
    router.push(`${ROUTES.VERIFY_EMAIL.url}?email=${encodeURIComponent(email)}`);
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
  }

  return { form, onSubmit, isPending };
}