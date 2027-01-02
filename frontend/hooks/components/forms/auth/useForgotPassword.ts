import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { ROUTES } from '@/constants/routes';
import { useForgotPasswordApi } from '@/hooks/http-api/auth/useForgotPasswordApi';

const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

export const useForgotPasswordForm = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const form = useForm<z.infer<typeof forgotPasswordSchema>>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: searchParams.get('email') || '' },
    });

    const {mutate: handleForgotPassword, isPending} = useForgotPasswordApi(() => {
        sessionStorage.setItem('rhinover-password-reset', JSON.stringify({ email: form.getValues('email').trim(), requestedAt: Date.now() }));
        router.push(ROUTES.RESET_PASSWORD.url);
    });

    const onSubmit = (values: z.infer<typeof forgotPasswordSchema>) => {
        handleForgotPassword(values);
    }

    return { form, onSubmit, isPending };
}