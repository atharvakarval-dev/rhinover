import { useState, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import z from "zod";

import { ContactFormProps } from "@/components/forms/contact-form";
import { useContactCreateApi } from "@/hooks/http-api/contacts/useContactCreateApi";
import { useContactDetailApi } from "@/hooks/http-api/contacts/useContactDetailApi";
import { useContactUpdateApi } from "@/hooks/http-api/contacts/useContactUpdateApi";

const contactCreateSchema = z.object({
  firstName: z.string().min(1, "First Name is required"),
  lastName: z.string().optional(),
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  contactNumber: z.string().optional(),
  jobTitle: z.string().optional(),
  companyName: z.string().optional(),
  associatedCompany: z
    .array(z.object({ value: z.number(), label: z.string() }))
    .max(1)
    .optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  owner: z
    .array(z.object({ value: z.number(), label: z.string() }))
    .min(1, "Contact owner is required"),
});

const formDefaultValues = {
  firstName: "",
  lastName: "",
  email: "",
  contactNumber: "",
  jobTitle: "",
  companyName: "",
  associatedCompany: [],
  city: "",
  state: "",
  country: "",
  owner: [],
};

export const useContactForm = (props: ContactFormProps) => {
  const [createOpen, setCreateOpen] = useState(false);
  const [customValues, setCustomValues] = useState<Record<string, unknown>>({});
  const open = Boolean(props.id) || createOpen;
  const setOpen = (value: boolean) => setCreateOpen(value);

  const form = useForm<z.infer<typeof contactCreateSchema>>({
    resolver: zodResolver(contactCreateSchema),
    defaultValues: formDefaultValues,
  });

  const { data: contactDetail } = useContactDetailApi({ id: props.id });

  const { mutate: createContact, isPending } = useContactCreateApi((data) => {
    setOpen(false);
    form.reset(formDefaultValues);
    setCustomValues({});
    if (props.onClose) {
      props.onClose(data);
    }
  });

  const { mutate: updateContact, isPending: isContactUpdating } =
    useContactUpdateApi(() => {
      setOpen(false);
      form.reset(formDefaultValues);
      setCustomValues({});
      if (props.onClose) {
        props.onClose();
      }
    });

  useEffect(() => {
    if (contactDetail?.id) {
      form.reset({
        firstName: contactDetail.firstName,
        lastName: contactDetail.lastName,
        email: contactDetail.email,
        contactNumber: contactDetail.contactNumber,
        jobTitle: contactDetail.jobTitle || "",
        companyName: contactDetail.companyName || "",
        associatedCompany: contactDetail.companyId
          ? [
              {
                value: contactDetail.companyId,
                label:
                  contactDetail.companyName ||
                  `Company ${contactDetail.companyId}`,
              },
            ]
          : [],
        city: contactDetail.city || "",
        state: contactDetail.state || "",
        country: contactDetail.country || "",
        owner: [
          {
            value: contactDetail.owner?.id,
            label: `${contactDetail.owner?.firstName} ${contactDetail.owner?.lastName}`,
          },
        ],
      });
    }
  }, [contactDetail, form]);

  const onSubmit = (values: z.infer<typeof contactCreateSchema>) => {
    const [{ value } = {}] = values.owner;
    if (value === null || value === undefined) {return;}
    const associatedCompanyId = values.associatedCompany?.[0]?.value;
    const payload = {
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      contactNumber: values.contactNumber,
      jobTitle: values.jobTitle,
      companyName: values.companyName,
      city: values.city,
      state: values.state,
      country: values.country,
      ownerId: value,
      ...(Object.keys(customValues).length > 0 ? { customValues } : {}),
    };
    if (contactDetail?.id) {
      updateContact({
        ...payload,
        companyId: associatedCompanyId ?? null,
        id: contactDetail.id,
      });
    } else {
      createContact({
        ...payload,
        ...(associatedCompanyId !== null && associatedCompanyId !== undefined
          ? { companyId: associatedCompanyId }
          : {}),
      });
    }
  };

  const handleClose = () => {
    if (isPending || isContactUpdating) {
      return;
    }
    form.reset(formDefaultValues);
    setCustomValues({});
    setOpen(false);
    if (props.onClose) {
      props.onClose();
    }
  };

  return {
    contactDetail,
    open,
    setOpen,
    onSubmit,
    form,
    isPending,
    isContactUpdating,
    handleClose,
    setCustomValues,
  };
};
