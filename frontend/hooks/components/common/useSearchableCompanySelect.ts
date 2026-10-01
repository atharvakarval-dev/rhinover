import { useEffect, useMemo, useState } from "react";

import { SearchableCompanyProps } from "@/components/common/searchable-company-select";
import { useCompanySearchApi } from "@/hooks/http-api/companies/useCompanySearchApi";

export const useSearchableCompanySelect = (props: SearchableCompanyProps) => {
    const [searchParams, setSearchParams] = useState({take: 10, skip: 0, filter: { query: '' }});

    const { data, isLoading: isSearching } = useCompanySearchApi(searchParams, props.enabled);

    useEffect(() => {
        if(props.onLoading) {
            props.onLoading(isSearching);
        }
    }, [isSearching]);

    useEffect(() => {
        if(props.enableDefaultSelect && data?.companies && data.companies.length > 0) {
            const [{ id, name, domain }] = data.companies;
            props.onSelectionChange([{ value: id, label: `${name} - ${domain}` }]);
        }
    }, [data]);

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
