import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { useChangePasswordApi } from "@/hooks/http-api/auth/useChangePasswordApi";

const changePasswordSchema = z.object({
    password: z.string().min(1, 'Current Password is required'),
    newPassword: z.string().min(1, 'New Password is required'),
    confirmPassword: z.string().min(1, 'Confirm Password is required'),
}).superRefine(({ newPassword, confirmPassword }, ctx) => {
    if (confirmPassword !== newPassword) {
        ctx.addIssue({
            code: 'custom',
            message: 'Passwords do not match',
            path: ['confirmPassword'],
        });
    }
});

export const useChangePasswordForm = (toggleMoal: () => void) => {
    const form = useForm<z.infer<typeof changePasswordSchema>>({
        resolver: zodResolver(changePasswordSchema),
        defaultValues: {
            password: '',
            newPassword: '',
            confirmPassword: '',
        },
    });

    const { mutate: handleChangePassword, isPending } = useChangePasswordApi(() => {
        handleFormClose();
    });

    const onSubmit = (values: z.infer<typeof changePasswordSchema>) => {
        handleChangePassword({ password: values.password, newPassword: values.newPassword });
    }

    const handleFormClose = () => {
        form.reset({});
        toggleMoal();
    }


    return {onSubmit, form, isPending, handleFormClose};
}