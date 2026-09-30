import React, { useMemo, useState } from "react";

import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { AssociationType } from "@/constants/tasks";
import { useDealSearchApi } from "@/hooks/http-api/deals/useDealSearchApi";

import { TextInputSearch } from "../text-input-search";
import { AssociateTo } from "./associate-to";

interface AssociateContactsProps {
  selected: Array<{
    id: number;
    firstName: string;
    lastName: string;
    type: AssociationType;
  }>;
  onSelect: (
    data: { id: number, firstName: string, lasttName: string, type: AssociationType }
  ) => void;
}

export const AssociateDeals = ({ selected = [], onSelect }: AssociateContactsProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading: isSearching } = useDealSearchApi({
    take: PAGINATION_DEFAULT.take, skip: PAGINATION_DEFAULT.skip, filter: { query: searchQuery }
  }, true);

  const deals = useMemo(() => {
    if(data?.deals) {
      const dealsNotInResult = selected.filter(
        (deal) => !data.deals.some((s) => s.id === deal.id)
      );
      return [...dealsNotInResult, ...data.deals];
    }
    return selected;
  }, [data, selected]);

  return (
    <>
      <div className="mb-1">
        <TextInputSearch
          isLoading={isSearching}
          placeholder="Search Deals..."
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery('')}
        />
      </div>
      <div className="overflow-auto h-full">
        {deals.map((deal) => {
          const isSelected = selected.some((s) => s.id === deal.id);
          return (
          <AssociateTo
            key={deal.id}
            onClick={() => onSelect({...deal, type: AssociationType.DEAL})}
            selected={isSelected}
            label={deal.name}
          />
        )})}
      </div>
    </>
  )
}