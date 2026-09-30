import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ROUTES } from '@/constants/routes';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForgotPasswordApi } from '@/hooks/http-api/auth/useForgotPasswordApi';

const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required'),
});

export const useForgotPasswordForm = () => {
    const router = useRouter();
    const searchParams = useSearchParams();

    const form = useForm<z.infer<typeof forgotPasswordSchema>>({
        resolver: zodResolver(forgotPasswordSchema),
        defaultValues: { email: searchParams.get('email') || '' },
    });

    const {mutate: handleForgotPassword, isPending} = useForgotPasswordApi(() => {
        router.push(`${ROUTES.RESET_PASSWORD.url}?email=${form.getValues('email')}`);
    });

    const onSubmit = (values: z.infer<typeof forgotPasswordSchema>) => {
        handleForgotPassword(values);
    }

    return { form, onSubmit, isPending };
}