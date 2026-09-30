import { SearchableContactProps } from "@/components/common/searchable-contact-select";
import { useContactSearchApi } from "@/hooks/http-api/contacts/useContactSearchApi";
import { useEffect, useMemo, useState } from "react";

export const useSearchableContactSelect = (props: SearchableContactProps) => {
    const [searchParams, setSearchParams] = useState({take: 10, skip: 0, filter: { query: '' }});

    const { data, isLoading: isSearching } = useContactSearchApi(searchParams, props.enabled);

    useEffect(() => {
        if(props.onLoading) {
            props.onLoading(isSearching);
        }
    }, [isSearching]);

    useEffect(() => {
        if(props.enableDefaultSelect && data?.contacts && data.contacts.length > 0) {
            const [{ id, firstName, lastName, email }] = data.contacts;
            props.onSelectionChange([{ value: id, label: `${firstName} ${lastName} - ${email}` }]);
        }
    }, [data]);

    const contactsSearchResult = useMemo(() => {
        if(data?.contacts && data.contacts.length > 0) {
            return data.contacts.map((contact) => ({ 
                value: contact.id,
                label: `${contact.firstName} ${contact.lastName} - ${contact.email}`
            }));
        }
        return [];
    }, [data])

    const handleSearchQueryParams = (value: string) => {
        setSearchParams({ ...searchParams, filter: { query: value } })
    }

    return { handleSearchQueryParams, contactsSearchResult, isSearching, searchParams }
}