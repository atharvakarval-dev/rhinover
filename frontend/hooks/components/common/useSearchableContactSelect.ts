import { useEffect, useMemo, useState } from "react";

import { SearchableContactProps } from "@/components/common/searchable-contact-select";
import { useContactSearchApi } from "@/hooks/http-api/contacts/useContactSearchApi";

export const useSearchableContactSelect = (props: SearchableContactProps) => {
    const { enabled, onLoading, enableDefaultSelect, onSelectionChange } = props;
    const [searchParams, setSearchParams] = useState({take: 10, skip: 0, filter: { query: '' }});

    const { data, isLoading: isSearching } = useContactSearchApi(searchParams, enabled);

    useEffect(() => {
        if(onLoading) {
            onLoading(isSearching);
        }
    }, [isSearching, onLoading]);

    useEffect(() => {
        if(enableDefaultSelect && data?.contacts && data.contacts.length > 0) {
            const [{ id, firstName, lastName, email }] = data.contacts;
            onSelectionChange([{ value: id, label: `${firstName} ${lastName} - ${email}` }]);
        }
    }, [data, enableDefaultSelect, onSelectionChange]);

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
