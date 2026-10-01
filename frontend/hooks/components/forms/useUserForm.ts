import { useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";

import { UserFormProps } from "@/components/forms/user-form";
import { UserRoles , USER_DEFAULT_ROLE_OPTION, UserStatusList } from "@/constants/users";
import { useUserCreateApi } from "@/hooks/http-api/users/useUserCreateApi";
import { useUserDetailApi } from "@/hooks/http-api/users/useUserDetailApi";
import { useUserUpdateApi } from "@/hooks/http-api/users/useUserUpdateApi";

const userCreateSchema = z.object({
  firstName: z.string().min(1, 'First Name is required'),
  lastName: z.string().optional(),
  email: z.string().min(1, 'Email is required'),
  phoneNumber: z.string().optional(),
  role: z.array(z.object({ value: z.enum(UserRoles), label: z.string() })).min(1, 'Role is required'),
  isActive: z.array(z.object({ value: z.boolean(), label: z.string() })).min(1, 'Status is required')
});

const formDefaultValues = {
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    role: USER_DEFAULT_ROLE_OPTION,
    isActive: [UserStatusList[0]],
}

export const useUserForm = (props: UserFormProps) => {
    const [open, setOpen] = useState(false);

    const form = useForm<z.infer<typeof userCreateSchema>>({
        resolver: zodResolver(userCreateSchema),
        defaultValues: formDefaultValues,
    });

    const { data: userDetail } = useUserDetailApi({
        id: props.id === undefined ? undefined : String(props.id),
    });

    const { mutate: createUser, isPending } = useUserCreateApi(() => {
        setOpen(false);
        form.reset(formDefaultValues);
        if(props.onClose) {
            props.onClose();
        }
    });

    const { mutate: updateUser, isPending: isUpdating } = useUserUpdateApi(() => {
        setOpen(false);
        form.reset(formDefaultValues);
        if(props.onClose) {props.onClose();}
    });

    useEffect(() => {
        if(userDetail?.id) {
            const activeStatus = UserStatusList.find((status) => status.value === userDetail.isActive);
            form.reset({
                firstName: userDetail.firstName,
                lastName: userDetail.lastName,
                email: userDetail.email,
                phoneNumber: userDetail.mobileNumber,
                role: [{ label: userDetail.role, value: userDetail.role }],
                isActive: [activeStatus],
            });
        }
    }, [userDetail])

    const onSubmit = (values: z.infer<typeof userCreateSchema>) => {
        const [{ value: role }] = values.role
        const payload = {
            firstName: values.firstName,
            lastName: values.lastName,
            mobileNumber: values.phoneNumber,
            role,
        };

        if(userDetail?.id) {
            const [{ value: isActive }] = values.isActive;
            updateUser({ ...payload, isActive, id: userDetail.id })
        } else {
            createUser({...payload, email: values.email});
        }
    }

    const handleClose = () => {
        if(isPending || isUpdating) {return;}
        setOpen(false);
        form.reset(formDefaultValues);
        if(props.onClose) {props.onClose();}
    }

    return { open: open || Boolean(userDetail?.id), setOpen, onSubmit, form, isPending, isUpdating, handleClose }
}
