import { useEffect, useMemo, useState } from "react";

import { SearchableCompanyProps } from "@/components/common/searchable-company-select";
import { useCompanySearchApi } from "@/hooks/http-api/companies/useCompanySearchApi";

export const useSearchableCompanySelect = (props: SearchableCompanyProps) => {
    const { enabled, onLoading, enableDefaultSelect, onSelectionChange } = props;
    const [searchParams, setSearchParams] = useState({take: 10, skip: 0, filter: { query: '' }});

    const { data, isLoading: isSearching } = useCompanySearchApi(searchParams, enabled);

    useEffect(() => {
        if(onLoading) {
            onLoading(isSearching);
        }
    }, [isSearching, onLoading]);

    useEffect(() => {
        if(enableDefaultSelect && data?.companies && data.companies.length > 0) {
            const [{ id, name, domain }] = data.companies;
            onSelectionChange([{ value: id, label: `${name} - ${domain}` }]);
        }
    }, [data, enableDefaultSelect, onSelectionChange]);

    const companiesSearchResult = useMemo(() => {
        if(data?.companies && data.companies.length > 0) {
            return data.companies.map((company) => ({
                value: company.id,
                label: `${company.name} - ${company.domain}`
            }));
        }
        return [];
    }, [data])

    const handleSearchQueryParams = (value: string) => {
        setSearchParams({ ...searchParams, filter: { query: value } })
    }

    return { handleSearchQueryParams, companiesSearchResult, isSearching }
}
