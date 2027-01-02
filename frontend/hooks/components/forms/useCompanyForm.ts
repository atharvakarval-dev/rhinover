import { DOMAIN } from "@/lib/input-patterns";
import { useState, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";

import { CompanyFormProps } from "@/components/forms/company-form";
import { useCompanyCreateApi } from "@/hooks/http-api/companies/useCompanyCreateApi";
import { useCompanyDetailApi } from "@/hooks/http-api/companies/useCompanyDetailApi";
import { useCompanyUpdateApi } from "@/hooks/http-api/companies/useCompanyUpdateApi";

const companyCreateSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  domain: z.string().trim().regex(DOMAIN, "Enter a domain such as example.com"),
  industry: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  owner: z
    .array(z.object({ value: z.number(), label: z.string() }))
    .min(1, "Company owner is required"),
});

const formDefaultValues = {
  name: "",
  domain: "",
  industry: "",
  city: "",
  state: "",
  country: "",
  owner: [],
};

export const useCompanyForm = (props: CompanyFormProps) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [customValues, setCustomValues] = useState<Record<string, unknown>>({});
  const open = Boolean(props.id) || createOpen;
  const setOpen = (value: boolean) => setCreateOpen(value);

  const form = useForm<z.infer<typeof companyCreateSchema>>({
    resolver: zodResolver(companyCreateSchema),
    defaultValues: formDefaultValues,
  });

  const { data: companyDetail } = useCompanyDetailApi({ id: props.id });

  useEffect(() => {
    if (companyDetail?.id) {
      form.reset({
        name: companyDetail.name,
        domain: companyDetail.domain,
        industry: companyDetail.industry,
        city: companyDetail.city,
        state: companyDetail.state,
        country: companyDetail.country,
        owner: [
          {
            value: companyDetail.owner?.id,
            label: `${companyDetail.owner?.firstName} ${companyDetail.owner?.lastName || ""}`,
          },
        ],
      });
    }
  }, [companyDetail, form, props.id]);

  const { mutate: createCompany, isPending } = useCompanyCreateApi((data) => {
    setOpen(false);
    form.reset(formDefaultValues);
    setCustomValues({});
    if (props.onClose) {
      props.onClose(data);
    }
  });

  const { mutate: updateCompany, isPending: isCompanyUpdating } =
    useCompanyUpdateApi(() => {
      setOpen(false);
      form.reset(formDefaultValues);
      setCustomValues({});
      if (props.onClose) {
        props.onClose();
      }
    });

  const onSubmit = (values: z.infer<typeof companyCreateSchema>) => {
    const [{ value } = {}] = values.owner;
    if (value === null || value === undefined) {return;}
    const payload = {
      name: values.name,
      domain: values.domain,
      industry: values.industry,
      city: values.city,
      state: values.state,
      country: values.country,
      ownerId: value,
      ...(Object.keys(customValues).length > 0 ? { customValues } : {}),
    };
    if (props.id) {
      updateCompany({ ...payload, id: Number(props.id) });
    } else {
      createCompany(payload);
    }
  };

  const handleClose = () => {
    if (isPending || isCompanyUpdating) {
      return;
    }
    setOpen(false);
    form.reset(formDefaultValues);
    setCustomValues({});
    if (props.onClose) {
      props.onClose();
    }
  };

  return {
    open,
    setOpen,
    onSubmit,
    form,
    isPending,
    isCompanyUpdating,
    handleClose,
    setCustomValues,
  };
};
