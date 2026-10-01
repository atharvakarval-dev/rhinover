import { useCallback, useEffect, useMemo, useState } from "react";

import { useParams } from "next/navigation";

import { DEAL_CONTACT_ASSIGN_TAB_IDS } from "@/constants/deals";
import { useContactSearchApi } from "@/hooks/http-api/contacts/useContactSearchApi";
import { useDealContactAssignApi } from "@/hooks/http-api/deals/useDealContactAssignApi";
import { useDealContactRemoveApi } from "@/hooks/http-api/deals/useDealContactRemoveApi";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { CreateContactResponseType } from "@/services/contacts/icontacts-service";

const defaultSearchParams = { take: 10, skip: 0, filter: { query: '' } };

export const useDealContactUpdate = () => {
    const { id } = useParams();
    const [open, setOpen] = useState(false);
    const { data: dealDetail } = useFetchDealDetailApi(id);
    const [activeTab, setActiveTab] = useState(DEAL_CONTACT_ASSIGN_TAB_IDS.assign);
    const [contactsList, setContactsList] = useState<{ value: number; label: string }[]>([]);
    const [searchParams, setSearchParams] = useState(defaultSearchParams);

    const { data, isLoading, refetch } = useContactSearchApi(searchParams, open);
    const { mutate: handleDealContactAssign } = useDealContactAssignApi();
    const { mutate: handleDealContactRemove } = useDealContactRemoveApi();

    useEffect(() => {
        prepareContactsList();
    }, [data]);

    const prepareContactsList = useCallback(() => {
        if(data?.contacts) {
            const list = data.contacts.map((contact) => ({ value: contact.id, label: `${contact.firstName} ${contact.lastName} (${contact.email})` }));
            setContactsList((prev) => [...prev, ...list]);
        }
    }, [data])

    const selectedContacts = useMemo(() => {
        if(!dealDetail?.contacts || dealDetail.contacts.length === 0) {return [];}
        return dealDetail.contacts.map((contact) => (
            { value: contact.id, label: `${contact.firstName} ${contact.lastName}` }
        ));

    }, [dealDetail])

    const handleUpdate = (_selectedOptions, selectedOption) => {
        const assignedContact = dealDetail?.contacts.find((contact) => contact.id === selectedOption.value);
        if(assignedContact) {
            handleDealContactRemove({ dealId: id, contactId: selectedOption.value });
        } else {
            handleDealContactAssign({ dealId: id, contactIds: [selectedOption.value] });
        }
    }

    const handleRemove = (contact) => {
        handleDealContactRemove({ dealId: id, contactId: contact.value });
    }

    const handleOpenChange = (value: boolean) => {
        if(!value) {
            setSearchParams(defaultSearchParams);
        }
        setOpen(value);
    }

    const handleSearchQueryParams = useCallback(({ query = '', loadMore = false }) => {
        const totalRecords = data?.total || 0;
        setSearchParams((prev) => {
            if(loadMore) {
                if(totalRecords && prev.skip + prev.take > totalRecords ) {
                    return prev;
                }
                return { ...prev, skip: prev.skip + prev.take };
            } else if (prev.filter.query !== query) {
                setContactsList([]);
                return { ...defaultSearchParams, filter: { query } };
            }
            return prev;
        });
    }, [data])

    const handleContactCreate = (data: CreateContactResponseType) => {
        handleDealContactAssign({ dealId: id, contactIds: [data.contact.id] });
        setActiveTab(DEAL_CONTACT_ASSIGN_TAB_IDS.assign);
        setContactsList([]);
        refetch();
    }

    return {
        data,
        handleContactCreate,
        handleSearchQueryParams,
        contactsList,
        isLoading,
        selectedContacts,
        handleUpdate,
        open,
        handleOpenChange,
        activeTab,
        setActiveTab,
        handleRemove,
    }
}