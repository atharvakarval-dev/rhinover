import React, { useMemo, useState } from "react";

import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { AssociationType } from "@/constants/tasks";
import { useContactSearchApi } from "@/hooks/http-api/contacts/useContactSearchApi";

import { TextInputSearch } from "../text-input-search";
import { AssociateTo } from "./associate-to";

interface AssociateContactsProps {
  selected: Array<{
    id: number;
    firstName: string;
    lastName?: string;
    email: string;
    type: AssociationType;
  }>;
  onSelect: (
    data: { id: number, firstName: string, lastName?: string, type: AssociationType }
  ) => void;
}

export const AssociateContacts = ({ selected = [], onSelect }: AssociateContactsProps) => {
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading: isSearching } = useContactSearchApi({
    take: PAGINATION_DEFAULT.take, skip: PAGINATION_DEFAULT.skip, filter: { query: searchQuery }
  }, true);

  const contacts = useMemo(() => {
      if(data?.contacts) {
        const contactsNotInResult = selected.filter(
          (contact) => !data.contacts.some((s) => s.id === contact.id)
        );
        return [...contactsNotInResult, ...data.contacts];
      }
      return selected;
    }, [data, selected]);

  return (
    <>
      <div className="mb-1">
        <TextInputSearch
          isLoading={isSearching}
          placeholder="Search Contacts..."
          onChange={(e) => setSearchQuery(e.target.value)}
          onClear={() => setSearchQuery('')}
        />
      </div>
      <div className="overflow-auto h-full">
        {contacts.map((contact) => {
          const isSelected = selected.some((s) => s.id === contact.id);
          return (
          <AssociateTo
            key={contact.id}
            onClick={() => onSelect({...contact, type: AssociationType.CONTACT})}
            selected={isSelected}
            label={`${contact.firstName}
            ${contact.lastName} ${contact.email || ''}`}
          />
        )})}
      </div>
    </>
  )
}