import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCompanyCreateApi } from "@/hooks/http-api/companies/useCompanyCreateApi";
import { CompanyFormProps } from "@/components/forms/company-form";
import { useCompanyUpdateApi } from "@/hooks/http-api/companies/useCompanyUpdateApi";
import { useCompanyDetailApi } from "@/hooks/http-api/companies/useCompanyDetailApi";

const companyCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  domain: z.string().min(1, 'Domain is required'),
  industry: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  owner: z.array(z.object({ value: z.number(), label: z.string() })).min(1, 'Company owner is required')
});

const formDefaultValues = {
    name: '',
    domain: '',
    industry: '',
    city: '',
    state: '',
    country: '',
    owner: [],
}

export const useCompanyForm = (props: CompanyFormProps) => {
    const [open, setOpen] = useState(false);

    const form = useForm<z.infer<typeof companyCreateSchema>>({
        resolver: zodResolver(companyCreateSchema),
        defaultValues: formDefaultValues,
    });

    const { data: companyDetail } = useCompanyDetailApi({ id: props.id });

    useEffect(() => {
        if(companyDetail?.id) {
            setOpen(true);
            form.reset({
                name: companyDetail.name,
                domain: companyDetail.domain,
                industry: companyDetail.industry,
                city: companyDetail.city,
                state: companyDetail.state,
                country: companyDetail.country,
                owner: [{ value: companyDetail.owner?.id, label: `${companyDetail.owner?.firstName} ${companyDetail.owner?.lastName || ''}` }]
            });
        }
    }, [companyDetail, props.id])

    const { mutate: createCompany, isPending } = useCompanyCreateApi((data) => {
        setOpen(false);
        form.reset(formDefaultValues);
        if(props.onClose) {
            props.onClose(data);
        }
    });

    const { mutate: updateCompany, isPending: isCompanyUpdating } = useCompanyUpdateApi(() => {
        setOpen(false);
        form.reset(formDefaultValues);
        if(props.onClose) {
            props.onClose();
        }
    });

    const onSubmit = (values: z.infer<typeof companyCreateSchema>) => {
        const [{ value } = {}] = values.owner
        const payload = {
            name: values.name,
            domain: values.domain,
            industry: values.industry,
            city: values.city,
            state: values.state,
            country: values.country,
            ownerId: value,
        };
        if(props.id) {
            updateCompany({...payload, id: props.id});
        } else {
            createCompany(payload);
        }
    }

    const handleClose = () => {
        if(isPending || isCompanyUpdating) return;
        setOpen(false);
        form.reset(formDefaultValues);
        if(props.onClose) props.onClose();
        
    }

    return { open, setOpen, onSubmit, form, isPending, isCompanyUpdating, handleClose }
}
