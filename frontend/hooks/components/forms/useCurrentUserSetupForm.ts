import { useEffect, useState } from "react";

import { useOrganisationRegisterApi } from "@/hooks/http-api/organisation/useOrganisationRegisterApi";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";
import { useCurrentUserDetailsApi } from "@/hooks/http-api/users/useCurrentUserDetailsFetchApi";
import { setAuthToken } from "@/store/local-storage";

const organisationFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phoneNumber: z.string().min(1, 'Phone number is required'),
  website: z.string().min(1, 'Website is required'),
  industry: z.string().min(1, 'Industry is required'),
  teamSize: z.string().min(1, 'Team size is required'),
});

export const useCurrentUserSetupForm = () => {
    const { data: userData, isLoading } = useCurrentUserDetailsApi();
    const [setupPending, setSetupPending] = useState(false);

    useEffect(() => {
      if(!isLoading && userData?.organizations?.length === 0) {
        setSetupPending(true);
      }
    }, [userData, isLoading]);

    const {mutate: handleOrganisationRegistration, isPending} = useOrganisationRegisterApi((response) => {
        if(!!response?.token) {
            setAuthToken(response.token);
            setSetupPending(false);
        }
    });

    const form = useForm<z.infer<typeof organisationFormSchema>>({
    resolver: zodResolver(organisationFormSchema),
    defaultValues: {
        name: '',
        phoneNumber: '',
        website: '',
        industry: '',
        teamSize: '',  
    },
    });

    const onSubmit = (values: z.infer<typeof organisationFormSchema>) => {
      handleOrganisationRegistration(values);
    }

    return { form, onSubmit, setupPending, setSetupPending, isPending };
}