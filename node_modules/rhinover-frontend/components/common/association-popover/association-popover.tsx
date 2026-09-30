import React, { useCallback, useMemo, useState } from "react";

import { Text } from "@/components/common/text";
import { Card } from '@/components/ui/card';
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { AssociationChangeEnum } from "@/constants/associations";
import { AssociationType } from "@/constants/tasks";

import { AssociateCompanies } from "./associate-companies";
import { AssociateContacts } from "./associate-contacts";
import { AssociateDeals } from "./associate-deals";
import { Association } from "./association";

interface AssociationProps {
  id: number;
  name?: string;
  firstName?: string;
  lastName?: string;
  type: AssociationType;
}

export interface AssociationPopoverProps {
  onChange: (
    data: AssociationProps[], record?: { data: AssociationProps, action: AssociationChangeEnum }
  ) => void;
  selected: AssociationProps[];
}

const AssociationTypes = [
  {label: 'Deals', value: AssociationType.DEAL },
  {label: 'Companies', value: AssociationType.COMPANY },
  {label: 'Contacs', value: AssociationType.CONTACT },
]

export const AssociationPopover = ({
  onChange, selected }: AssociationPopoverProps
) => {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(AssociationType.DEAL);

  const { deals, companies, contacts } = useMemo(() => {
    const deals = selected.filter(
      (association) => association.type === AssociationType.DEAL
    );
    const companies = selected.filter(
      (association) => association.type === AssociationType.COMPANY
    );
    const contacts = selected.filter(
      (association) => association.type === AssociationType.CONTACT
    );
    return { deals, companies, contacts };
  }, [selected])

  const handleAssociationSelect = useCallback(
    (association: AssociationProps) => {
    const isItemSelected = selected.some(
      (prevItem) => prevItem.id === association.id && prevItem.type === association.type
    );
    let items = [];
    let action = AssociationChangeEnum.selected;
    if (isItemSelected) {
      items = selected.filter((item) => {
          return !(item.id === association.id && item.type === association.type)
      });
      action = AssociationChangeEnum.removed;
    } else {
      items = [...selected, association];
    }
    onChange(items, { data: association, action });
  }, [selected, onChange])

  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
    >
      <PopoverTrigger asChild>
        <div className="relative my-1 cursor-pointer" onClick={() => setOpen(!open)}>
          <Text color="primary">{selected.length} association(s)</Text>
        </div>
      </PopoverTrigger>
      <PopoverContent className="min-w-120 p-0" align="start">
        <Card className="flex flex-row h-60 p-0">
          <div className="min-w-50 overflow-auto border-r-1">
            <div className="flex justify-between items-center p-2 pt-4 pr-4 border-b-1 mb-1">
              <div>
                <Text>Selected</Text>
              </div>
              <div>
                <Text>{selected.length}</Text>
              </div>
            </div>
            {AssociationTypes.map((association) => {
              let count = 0;

              if(association.value === AssociationType.DEAL) {
                count = deals.length
              } else if (association.value === AssociationType.COMPANY) {
                count = companies.length
              } else if (association.value === AssociationType.CONTACT) {
                count = contacts.length
              }

              return (
                <Association
                  key={association.value}
                  active={active === association.value}
                  label={association.label}
                  count={count}
                  onClick={() => {
                    setActive(association.value);
                  }}
                />
              );
            })}
          </div>
          <div className="flex-1 p-2 overflow-auto">
            {active === AssociationType.DEAL && (
              <AssociateDeals
                selected={deals}
                onSelect={handleAssociationSelect}
              />
            )}
            {active === AssociationType.COMPANY && (
              <AssociateCompanies
                selected={companies}
                onSelect={handleAssociationSelect}
              />
            )}
            {active === AssociationType.CONTACT && (
              <AssociateContacts
                selected={contacts}
                onSelect={handleAssociationSelect}
              />
            )}
          </div>
        </Card>
      </PopoverContent>
    </Popover>
  );
}