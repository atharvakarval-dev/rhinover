import { PHONE, WEBSITE, TEAM_SIZE } from "@/lib/input-patterns";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";

import { useOrganisationRegisterApi } from "@/hooks/http-api/organisation/useOrganisationRegisterApi";
import { useCurrentUserDetailsApi } from "@/hooks/http-api/users/useCurrentUserDetailsFetchApi";
import { setAuthToken } from "@/store/local-storage";

const organisationFormSchema = z.object({
  name: z.string().trim().min(3, "Enter at least 3 characters"),
  phoneNumber: z.string().trim().regex(PHONE, "Enter 7–15 phone digits"),
  website: z.string().trim().regex(WEBSITE, "Enter a website such as https://example.com"),
  industry: z.string().min(1, "Industry is required"),
  teamSize: z.string().trim().regex(TEAM_SIZE, "Enter a team size such as 5 or 1-10"),
});

export const useCurrentUserSetupForm = () => {
  const { data: userData, isLoading } = useCurrentUserDetailsApi();
  const setupPending = !isLoading && userData?.organizations?.length === 0;

  const { mutate: handleOrganisationRegistration, isPending } =
    useOrganisationRegisterApi((response) => {
      if (response?.token) {
        setAuthToken(response.token);
      }
      // Force navigation to select-plan so newly registered user chooses their subscription plan
      window.location.href = '/select-plan';
    });

  const form = useForm<z.infer<typeof organisationFormSchema>>({
    resolver: zodResolver(organisationFormSchema),
    defaultValues: {
      name: "",
      phoneNumber: "",
      website: "",
      industry: "",
      teamSize: "",
    },
  });

  const onSubmit = (values: z.infer<typeof organisationFormSchema>) => {
    handleOrganisationRegistration(values);
  };

  return { form, onSubmit, setupPending, isPending };
};
