import React, { useMemo, useState } from "react";

import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { AssociationType } from "@/constants/tasks";
import { useCompanySearchApi } from "@/hooks/http-api/companies/useCompanySearchApi";

import { TextInputSearch } from "../text-input-search";
import { AssociateTo } from "./associate-to";

interface AssociateCompaniesProps {
  onSelect: (data: { id: number, name: string, type: AssociationType }) => void;
  selected: Array<{
    id: number;
    name: string;
    type: AssociationType
  }>
}

export const AssociateCompanies = ({ onSelect, selected = [] }: AssociateCompaniesProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading: isSearching } = useCompanySearchApi({
    take: PAGINATION_DEFAULT.take, skip: PAGINATION_DEFAULT.skip, filter: { query: searchQuery }
  }, true);

  const companies = useMemo(() => {
    if(data?.companies) {
      const companiesNotInResult = selected.filter(
        (company) => !data.companies.some((s) => s.id === company.id)
      );
      return [...companiesNotInResult, ...data.companies];
    }
    return selected;
  }, [data, selected]);

  return (
    <>
      <div className="mb-1">
        <TextInputSearch
          isLoading={isSearching}
          placeholder="Search Companies..."
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery('')}
        />
      </div>
      <div className="overflow-auto h-full">
        {companies.map((company) => {
          const isSelected = selected.some((s) => s.id === company.id);
          return (
            <AssociateTo
              key={company.id}
              onClick={() => onSelect({...company, type: AssociationType.COMPANY})}
              selected={isSelected}
              label={company.name}
            />);
        })}
      </div>
    </>
  )
}